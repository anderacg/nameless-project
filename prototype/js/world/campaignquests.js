'use strict';
/* Campaign milestones use the quest journal, tracker, archive and save records. */
const CAMPAIGN_GOALS={
  apex:{title:'Slay the Apex Beast',tag:'Hunt a legendary dragon',about:'Follow signs of a dragon into the wilds. Learn to read its attacks and bring back its trophy.'},
  rivals:{title:'Break the Rival Lords',tag:'Defeat two veteran commanders',about:'Scout their companies and defeat both rivals. Bring a trained army or catch each commander away from their allies.'},
  ruler:{title:'Become a Ruler',tag:'Earn the right to rule',about:'Earn the trust of a settlement and the recognition of every surviving realm. Return to your chosen seat to be proclaimed ruler.'}
};
const CAMPAIGN_CROWN={renown:150,respect:40,honor:25,distance:32,reach:3};
const CAMPAIGN_LESSONS={
  job:'Take a job from a settlement notice board.',
  pay:'Complete a job and collect your pay.',
  field:'Find your quarry and win an encounter, or hunt an animal for meat.',
  drink:'Fill your waterskins at a well or reachable shore.',
  rest:'Make camp on clear ground and recover stamina.',
  train:'Hire a soldier or improve your combat experience by winning a fight.'
};
/* next steps (the owner, 2026-12-21: "after First Steps, offer 2-3 next goals tied to your chosen ambition and show them in the
   tracker"): First Steps claimed, a main quest of three goals on the way to your ambition (none chosen yet: a general three, the
   last to choose one); the three follow the ambition as you choose it. Each [kind, n, its words]: counted from the band as it
   stands (troops, level, renown, standing: your best at a holding, ambition: one chosen) or since the quest began (wins, beasts:
   monsters slain, lairs: lairs, camps and caves cleared). All three done, its prize */
const NEXT_STEPS={
  apex:[['troops',10,'Hire soldiers'],['beasts',2,'Slay beasts or monsters'],['level',4,'Reach level 4']],
  rivals:[['troops',15,'Hire soldiers'],['wins',3,'Win battles'],['level',4,'Reach level 4']],
  ruler:[['renown',40,'Win renown'],['standing',15,'Earn standing at a holding'],['lairs',1,'Clear a lair, camp or cave']],
  none:[['troops',10,'Hire soldiers'],['wins',2,'Win battles'],['ambition',1,'Choose your ambition in Quests']],
  prize:{gold:80,xp:60}};
const CAMPAIGN_APEX={level:9,trialLevel:3,search:5,settlementGap:18,
  names:['Ashmaw','Cinderwing','Embercrest','Sablefang','Thornscale','Vesperclaw'],
  titles:['the Red Wake','the Crownless','the Cinder King','the Skybreaker','the Last Flame']};
const CAMPAIGN_RIVALS=[
  {style:'The Iron Guard',level:12,shield:16,ranged:8,melee:6,mounted:0,hint:'A shield line protects its archers. Spread out and attack the line from both sides.'},
  {style:'The Black Spurs',level:15,shield:8,ranged:7,melee:8,mounted:12,hint:'Veteran riders lead the charge. Use spears, tight terrain, or an ambush to break their momentum.'}
];
const campaignQuest=type=>{const q=P.quests.find(q=>q.type===type);return q&&Quest.as(q)};
const campaignRoll=key=>new RngStream(key,Rng.worldOf('campaign:'+key));
const campaignHolding=t=>t&&!t.gone&&!t.ruined()&&!foeAt(t)&&Gates.admits(t).ok&&Router.reach(P,t);
const campaignVenue=()=>[G.town?.ref,townBy(P.home),...TOWNS.slice().sort((a,b)=>qTiles(a,P)-qTiles(b,P))].find(campaignHolding);
// (a holding's: the badge it is done at, k: its notices, or its centre's for a seat; world/holdspots.js HoldSpots.goal)
const campaignGoalAt=(p,name,r,k='jobs')=>p?TOWNS.includes(p)&&!r?HoldSpots.goal(p,k,name):{x:p.x,y:p.y,name,...(r?{r}:{})}:null;
function campaignDanger(pw){
  const ratio=pw/Math.max(1,partyPower());
  return ratio>2?'Outmatched':ratio>1.3?'High risk':ratio>.9?'Challenging':'Ready';
}

class FirstStepsQuest extends StepQuest{
  setup(t){
    this.title='Make a Name';this.giver=t.name;this.text='Find work and learn the road. The other lessons count whenever you do them.';
    this.lessons={};this.takes({quiet:true,prize:{gold:35,xp:25,goods:{grain:3,water:2}}});
  }
  get cat(){return 'main'}
  reportLine(){return 'Claim your rewards in Quests'}
  steps(){return Object.entries(CAMPAIGN_LESSONS).map(([k,s])=>[s,!!this.lessons[k]])}
  earned(){return this.reward.gold}
  progress(){return this.todo()}
  todo(){
    if(!this.lessons.job)return 'Visit a notice board and take a job.';
    if(!this.lessons.pay)return 'Finish a job and collect your pay.';
    if(!this.lessons.drink&&survivalGuide.low('water'))return 'Fill your waterskins or buy a drink.';
    if(!this.lessons.rest&&P.bsta<65)return 'Find safe ground and rest.';
    return 'Claim your reward, or finish the remaining lessons first.';
  }
  seek(){
    if(this.lessons.pay)return null;
    if(this.lessons.job){
      const q=QuestTrack.quest(this.firstJob);
      if(q&&q!==this)return Quest.as(q).goal();
    }
    const t=campaignHolding(townBy(this.home))?townBy(this.home):campaignVenue();
    return campaignGoalAt(t,t?.name+' notice board');
  }
  note(key){if(!this.lessons[key])this.lessons[key]=true}
  paid(){if(this.lessons.pay)return;this.note('job');this.note('pay');QuestTrack.drop(this.journalKey)}
  complete(){if(!this.lessons.pay||!P.quests.includes(this))return;QuestChain.mark('campaign:first-steps');this.pay('learned');Campaign.next()}
  skip(){QuestChain.mark('campaign:first-steps');this.fate='left';P.quests=P.quests.filter(q=>q!==this);this.announceEnd('failed')}
}

// A battle site must be walkable, reachable from the hero's land, and outside populated ground.
function campaignGround(p){
  return EncounterSites.walk(p.x,p.y,4)&&Router.reach(P,p)&&!occAt(Math.floor(p.x/TILE),Math.floor(p.y/TILE));
}
function apexGround(r){
  const start=townBy(P.home)||P, S=CAMPAIGN_APEX;
  let best=null,score=-Infinity;
  for(let i=0;i<900;i++){
    const x=(r.int(3,MW-4)+.5)*TILE,y=(r.int(3,MH-4)+.5)*TILE,p={x,y};
    if(![T_OPEN,T_HILL,T_FOREST].includes(terrAt(x,y))||qTiles(p,start)<32)continue;
    const home=Spatial.nearestHolding(x,y);
    if(!home||qTiles(p,home)<S.settlementGap||!lairLand(x,y,true)||!campaignGround(p)||W.sites.some(s=>qTiles(s,p)<4))continue;
    const rank=MonsterRegions.at(x,y).tier*40+(terrAt(x,y)===T_HILL?18:0)-qTiles(p,start)*.18;
    if(rank>score){best=p;score=rank}
  }
  return best;
}
function apexTrial(den,r){
  // A local beast with real habitat requirements and a clear route to it.
  const ids=['griffin','bear','tiger','boar','scorpion','spider','wolf','slime'];
  for(let i=0;i<192;i++){
    const a=r.next()*Math.PI*2,d=r.int(7,i<128?18:36)*TILE,p={x:Math.floor((den.x+Math.cos(a)*d)/TILE)*TILE+TILE/2,y:Math.floor((den.y+Math.sin(a)*d)/TILE)*TILE+TILE/2};
    if(p.x<2*TILE||p.y<2*TILE||p.x>(MW-2)*TILE||p.y>(MH-2)*TILE||!campaignGround(p)||!lairLand(p.x,p.y,true))continue;
    if(!farFromHomes(p.x,p.y,8*TILE))continue;
    const tags=habitatAt(p.x,p.y),id=ids.find(k=>MONSTERS[k].where.some(w=>tags.includes(w)));
    if(id)return{...p,id,lv:CAMPAIGN_APEX.trialLevel,n:MONSTERS[id].count[0],name:MONSTERS[id].n};
  }
  return null;
}
function nextRival(r,omit=[],prefer=null){
  const candidates=W.lords.filter(l=>l.fac!==P.fac&&l.fac!=='player'&&RACES[FACS[l.fac]?.races[0]]&&!l.dead&&!l.gone&&!l.fight&&!omit.includes(l.id)&&
    fiefsOf(l.fac).some(t=>!t.gone&&Router.reach(P,t))).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  return r.pick(candidates.filter(l=>l.fac===prefer))||r.pick(candidates)||null;
}
function rivalArmy(l,rank){
  const S=CAMPAIGN_RIVALS[rank],race=RACES[FACS[l.fac].races[0]],trained=k=>UP[k]?.[0]||k;
  const cavalry=Object.keys(ST).filter(k=>ST[k].race===FACS[l.fac].races[0]&&ST[k].mounted&&ST[k].tier>=2).sort((a,b)=>ST[b].tier-ST[a].tier)[0];
  const troops=[[trained(race.shield),S.shield],[trained(race.ranged),S.ranged],[trained(race.melee),S.melee],[cavalry||trained(race.horse),S.mounted]].flatMap(([k,n])=>Array(n).fill(k));
  l.lv=Math.max(l.lv||1,S.level);l.xp=l.xp||0;l.renown=Math.max(l.renown||0,S.level*12);l.sk=l.sk||{};
  for(const k of ['lead','tact'])if(!l.sk[k]||l.sk[k].lv<S.level*3)l.sk[k]={lv:Math.min(SK_MADE,S.level*3),xp:0};
  l.troops=troops;l.campaignRank=rank;
}
class HeroAmbitionQuest extends StepQuest{
  setup(t){
    this.title='Hero’s Ambition';this.giver=t.name;this.text='Choose the achievement you want your hero to be remembered for.';
    this.stage='choose';this.takes({quiet:true,prize:{gold:300,xp:180,renown:35}});
  }
  get cat(){return 'main'}
  reportLine(){return this.ambition==='ruler'?'Return to your seat to accept the crown':'Completes when you defeat your chosen foes'}
  earned(){return this.reward.gold}
  choose(kind){
    if(this.stage!=='choose'||!Object.hasOwn(CAMPAIGN_GOALS,kind))return false;
    const t=campaignVenue();if(!t)return false;
    const r=campaignRoll(kind+':'+P.home);
    if(kind==='ruler'){
      this.ambition=kind;this.stage='recognition';this.pickCrownSeat();
    }else if(kind==='apex'){
      const den=apexGround(r);if(!den)return false;
      this.den={...den,id:'dragon',lv:CAMPAIGN_APEX.level,n:1,name:r.pick(CAMPAIGN_APEX.names)+', '+r.pick(CAMPAIGN_APEX.titles)};
      this.trial=apexTrial(den,r);
    }else{
      const a=nextRival(r),b=a&&(nextRival(r,W.lords.filter(l=>l.fac===a.fac).map(l=>l.id))||nextRival(r,[a.id]));
      if(!a||!b)return false;
      this.rivals=[a,b].map((l,rank)=>({id:l.id,fac:l.fac,name:l.name,rank,won:false,heard:false}));
    }
    if(kind!=='ruler'){this.ambition=kind;this.brief=t.name;this.stage='briefing'}
    Object.assign(this,{title:CAMPAIGN_GOALS[kind].title,text:CAMPAIGN_GOALS[kind].about});
    log('Ambition chosen: '+this.title+'.','gold','story',this.journalKey);
    if(G.town?.ref===t)this.arrive(t);
    return true;
  }
  arrive(t){
    if(this.stage!=='briefing')return;
    if(t.name!==this.brief&&campaignHolding(townBy(this.brief)))return;
    this.stage=this.ambition==='rivals'?'feud':this.trial?'trial':'apex';
    if(this.stage==='feud')this.refreshRivals();
    else this.spawnBeast();
    const line=this.stage==='feud'?'Scouts name the two rival companies. Read their strengths before you set out.':this.stage==='trial'?'Hunters found signs of a beast on the dragon’s trail. Start with the nearer quarry.':'Hunters have marked the dragon’s hunting ground. Prepare before following the trail.';
    log(line,'gold','story',this.journalKey);
  }
  beastSpec(){return this.stage==='trial'?this.trial:this.stage==='apex'?this.den:null}
  beast(){return W.monsters.find(m=>m.qid===this.id&&m.campaignStage===this.stage&&m.n>0)}
  spawnBeast(){
    const s=this.beastSpec();if(!s||this.beast())return;
    W.monsters.push(asMonster({...s,hx:s.x,hy:s.y,t:0,a:0,cool:0,qid:this.id,campaignStage:this.stage}));
  }
  refreshRivals(){
    for(const target of this.rivals.filter(r=>!r.won)){
      let lord=W.lords.find(l=>l.id===target.id);
      if(!lord||lord.gone||lord.fac===P.fac||lord.fac==='player'||!fiefsOf(lord.fac).some(t=>!t.gone&&Router.reach(P,t))){
        const r=campaignRoll('heir:'+target.id+':'+G.day),next=nextRival(r,this.rivals.map(o=>o.id),target.fac);
        if(!next)continue;
        log(next.name+' takes up the feud of '+target.name+'.','gold','story',this.journalKey);
        Object.assign(target,{id:next.id,fac:next.fac,name:next.name,heard:false});
        lord=next;
      }
      if(!lord.dead&&!lord.fight&&lord.campaignRank!==target.rank)rivalArmy(lord,target.rank);
    }
  }
  activeRival(lord){
    return this.stage==='feud'&&this.rivals.find(o=>!o.won&&o.id===lord.id&&lord.fac!==P.fac&&lord.fac!=='player'&&lord.campaignRank===o.rank);
  }
  targetRival(){return this.rivals.find(o=>!o.won)}
  rivalSeat(o){return fiefsOf(o.fac).filter(t=>!t.gone&&Router.reach(P,t)).sort((a,b)=>qTiles(a,P)-qTiles(b,P))[0]}
  crownSeat(){const t=townBy(this.seat);return t&&!t.gone&&!t.ruined()&&(!t.owner||t.owner==='player')?t:null}
  pickCrownSeat(){
    if(this.crownSeat())return;
    const home=townBy(P.home)||P,choices=TOWNS.filter(t=>(!t.owner||t.owner==='player')&&campaignHolding(t));
    const ranked=choices.sort((a,b)=>qTiles(b,home)-qTiles(a,home));
    this.seat=(ranked.find(t=>t.owner==='player')||ranked.find(t=>qTiles(t,home)>=CAMPAIGN_CROWN.distance)||ranked[0])?.name||null;
  }
  endorsements(){return FIDS.filter(f=>!W.dead[f]&&fiefsOf(f).some(t=>!t.gone)).map(f=>({f,honor:honorWith(f),peace:!hostileTo(f)}))}
  crownRequirements(){
    const C=CAMPAIGN_CROWN,t=this.crownSeat(),local=t?repAt(t.name):0;
    return [
      ['Earn renown · '+Math.floor(P.renown)+' / '+C.renown,P.renown>=C.renown],
      [t?'Earn the trust of '+htmlText(t.name)+' · '+Math.round(local)+' / '+C.respect:'Find a free settlement or establish a fief of your own',!!t&&local>=C.respect],
      ...this.endorsements().map(({f,honor,peace})=>['Recognition from the '+htmlText(FACS[f].n)+' · '+Math.round(honor)+' / '+C.honor+(peace?'':' · Hostile'),peace&&honor>=C.honor]),
      ['Stand independent of any mercenary contract',!P.fac]
    ];
  }
  crownWhy(){
    const t=this.crownSeat();if(!t)return 'A free settlement or a fief of your own is required.';
    if(!this.crownRequirements().every(([,done])=>done))return 'Complete the recognition requirements first.';
    if(!campaignHolding(t)||closedNow(t)||t.besieged())return 'The seat must be secure before the proclamation.';
    if(G.town?.ref!==t&&qTiles(P,gateSpot(t))>CAMPAIGN_CROWN.reach)return 'Return to your seat to accept the crown.';
    return '';
  }
  proclaim(){
    if(this.stage!=='recognition'||!P.quests.includes(this)||P.crown||this.crownWhy())return false;
    const t=this.crownSeat();t.owner='player';
    P.crown={seat:t.name,day:G.day};
    worldEvent({involved:true,text:htmlText(P.name||'Your hero')+' is proclaimed ruler at '+htmlText(t.name)+'.',cls:'good',fac:['player'],x:t.x,y:t.y,
      past:t.name+' chose its ruler'});
    this.complete();return true;
  }
  seek(){
    if(this.stage==='recognition'){
      const t=this.crownSeat();if(!t)return null;
      return campaignGoalAt(t,t.name+(repAt(t.name)<CAMPAIGN_CROWN.respect?' · Local support':' · Seat of rule'),0,'keep');
    }
    if(this.stage==='briefing'){
      const t=campaignHolding(townBy(this.brief))?townBy(this.brief):campaignVenue();
      return campaignGoalAt(t,t?.name+' scouting report');
    }
    if(this.stage==='feud'){
      const target=this.targetRival();if(!target||target.heard)return null;
      const t=this.rivalSeat(target);return campaignGoalAt(t,t?.name+' · '+target.name+'’s realm',0,'keep');
    }
    const s=this.beastSpec();return s&&!this.sighted?campaignGoalAt(s,s.name+' search area',CAMPAIGN_APEX.search):null;
  }
  todo(){
    if(this.stage==='choose')return 'Choose a campaign goal.';
    if(this.stage==='recognition'){
      const t=this.crownSeat();if(!t)return 'Find a free settlement or establish a fief as your seat.';
      if(repAt(t.name)<CAMPAIGN_CROWN.respect)return 'Help the people of '+t.name+' to earn their support.';
      if(this.crownRequirements().every(([,done])=>done))return 'Return to '+t.name+' and accept the crown.';
      return 'Earn renown and serve the surviving realms to win their recognition.';
    }
    if(this.stage==='briefing')return 'Visit the marked settlement to collect the scouting report.';
    if(this.stage==='feud'){
      const o=this.targetRival();return o?'Defeat '+o.name+' and '+CAMPAIGN_RIVALS[o.rank].style+'.':'Both rivals are defeated.';
    }
    const s=this.beastSpec();return this.sighted?'Defeat '+s.name+'.':'Search the marked area for '+s.name+'.';
  }
  progress(){return this.todo()}
  steps(){
    if(this.stage==='choose')return [['Choose an ambition.',false]];
    if(this.stage==='recognition')return [...this.crownRequirements(),['Accept the crown at your seat',false]];
    if(this.ambition==='rivals')return [['Collect the scouting report.',this.stage==='feud'],...this.rivals.map(o=>['Defeat '+htmlText(o.name)+' · '+CAMPAIGN_RIVALS[o.rank].style,o.won])];
    return [['Collect the hunters’ report.',this.stage!=='briefing'],...(this.trial?[['Defeat the beast on the trail.',this.stage==='apex']]:[]),['Slay '+htmlText(this.den.name)+'.',false]];
  }
  readiness(){
    if(this.stage==='recognition')return 'Take local jobs for reputation and help lords or their holdings to earn honor.';
    if(this.stage==='feud'){
      const o=this.targetRival(),l=o&&W.lords.find(l=>l.id===o.id);
      return l&&!l.dead?'Company outlook: '+campaignDanger(l.power()*lordTac([l]))+'. '+CAMPAIGN_RIVALS[o.rank].hint:'The rival company is regrouping.';
    }
    const s=this.beastSpec();if(!s)return '';
    const pw=monPower({...s,campaignStage:this.stage});
    return 'Company outlook: '+campaignDanger(pw)+'. '+(this.stage==='trial'?'Close in after the beast commits to an attack.':'Spread out at marked impacts and strike while the dragon recovers.');
  }
  poll(){
    if(this.stage==='recognition'){this.pickCrownSeat();return}
    if(this.stage==='feud'){
      const o=this.targetRival(),l=o&&W.lords.find(l=>l.id===o.id);
      if(l&&!o.heard&&l.inView(vis()))o.heard=true;
      return;
    }
    const m=this.beast();
    if(m&&!this.sighted&&m.inView(vis())){this.sighted=true;log('Quarry found: '+m.name+'.','gold','story',this.journalKey)}
  }
  lapse(){
    if(this.stage==='recognition')this.pickCrownSeat();
    else if(this.stage==='feud')this.refreshRivals();
    else if(this.beastSpec()&&!this.beast()&&!B&&!G.enc){this.sighted=false;this.spawnBeast()}
  }
  slain(m){
    if(m?.qid!==this.id||m.campaignStage!==this.stage)return;
    if(this.stage==='apex')return this.complete();
    if(this.stage==='trial'){this.stage='apex';this.sighted=false;this.spawnBeast();log('The trail leads to '+this.den.name+'. Look for the next search area.','gold','story',this.journalKey)}
  }
  beaten(lord){
    const o=lord&&this.activeRival(lord);if(!o)return;
    o.won=true;delete lord.campaignRank;
    log(lord.name+' yields the feud.','good','story',this.journalKey);
    if(this.rivals.every(r=>r.won))this.complete();
  }
  complete(){if(!P.quests.includes(this))return;QuestChain.mark('campaign:ambition');this.pay('fulfilled')}
}
// the three goals after First Steps (NEXT_STEPS)
class NextStepsQuest extends StepQuest{
  setup(t){this.title='Next Steps';this.giver=t.name;this.text='Grow your band toward your ambition.';this.count={wins:0,beasts:0,lairs:0};this.takes({quiet:true,prize:NEXT_STEPS.prize})}
  get cat(){return 'main'}
  get abandonable(){return true}
  reportLine(){return 'Completes when all three are done'}
  earned(){return this.reward.gold}
  plan(){return NEXT_STEPS[Campaign.ambition()?.ambition]||NEXT_STEPS.none}
  have(k){switch(k){case 'troops':return troopCount();case 'level':return P.level|0;case 'renown':return P.renown|0;case 'standing':return Math.max(0,...TOWNS.filter(t=>!t.gone).map(standingAt));
    case 'ambition':return Campaign.ambition()?.ambition||QuestChain.once('campaign:ambition')!=null?1:0;default:return this.count[k]||0}}
  steps(){return this.plan().map(([k,n,s])=>{const h=Math.min(n,this.have(k));return [s+(n>1&&k!=='level'?': '+h+' of '+n:''),h>=n]})}
  todo(){const s=this.steps().find(x=>!x[1]);return s?s[0]+'.':'All three done.'}
  progress(){return this.todo()}
  // (hiring next: the barracks of the nearest holding open to you)
  seek(){const k=this.plan().find(([k,n])=>this.have(k)<n)?.[0],t=k==='troops'&&campaignVenue();return t?campaignGoalAt(t,t.name+' barracks',null,t.T?.tabs.includes('recruit')?'recruit':'keep'):null}
  tally(k){if(P.quests.includes(this))this.count[k]=(this.count[k]||0)+1}
  check(){if(P.quests.includes(this)&&this.steps().every(x=>x[1])){QuestChain.mark('campaign:next-steps');this.pay('learned')}}
  abandon(){QuestChain.mark('campaign:next-steps');this.fail(null,'left')}
}
defineKinds('step',{},{firststeps:{cls:FirstStepsQuest},heroambition:{cls:HeroAmbitionQuest},nextsteps:{cls:NextStepsQuest}});
const CAMPAIGN_CHAIN={firststeps:'campaign:first-steps',heroambition:'campaign:ambition',nextsteps:'campaign:next-steps'};

const Campaign={
  guide(){return campaignQuest('firststeps')},
  ambition(){return campaignQuest('heroambition')},
  start(type){
    const active=campaignQuest(type);if(active)return active;
    if(QuestChain.once(CAMPAIGN_CHAIN[type])!=null)return null;
    const t=campaignVenue(),q=t&&Quest.make(type,t);
    return q?.accept()?q:null;
  },
  newGame(options){
    if(!options)return;
    if(options.guide!==false){const q=this.start('firststeps');if(q)QuestTrack.set(q.journalKey)}
    if(options.ambition){
      const q=this.start('heroambition');
      if(q?.choose(options.ambition)&&!QuestTrack.key())QuestTrack.set(q.journalKey);
    }
  },
  // (First Steps done: the next three, tracked)
  next(){const q=this.start('nextsteps');if(q){QuestTrack.set(q.journalKey);log('Next steps: '+q.steps().map(x=>x[0]).join('; ')+'.','gold','story',q.journalKey)}return q},
  nextSteps(){return campaignQuest('nextsteps')},
  lesson(key){this.guide()?.note(key)},
  rival(lord){return !!lord&&!!this.ambition()?.activeRival(lord)}
};
worldOn('quest:new',({q})=>{
  if(!q.counted)return;
  const guide=Campaign.guide();if(guide){guide.note('job');if(!QuestTrack.quest(guide.firstJob))guide.firstJob=q.journalKey}
});
worldOn('quest:ended',({e,how})=>{if(how==='paid'&&e.counted)Campaign.guide()?.paid()});
worldOn('questchain:ended',({e,how})=>{
  if((how==='done'||how==='ok')&&e?.k?.startsWith('book:'))Campaign.guide()?.paid();
});
worldOn('meat:hunted',()=>Campaign.lesson('field'));
worldOn('company:refilled',()=>Campaign.lesson('drink'));
worldOn('company:camped',()=>Campaign.lesson('rest'));
worldOn('company:hired',()=>Campaign.lesson('train'));
worldOn('monster:slain',({monster})=>{Campaign.ambition()?.slain(monster);Campaign.nextSteps()?.tally('beasts')});
worldOn('site:cleared',()=>Campaign.nextSteps()?.tally('lairs'));
worldOn('lord:beaten',({lord})=>Campaign.ambition()?.beaten(lord));
worldOn('battle:ended',({enc,how})=>{
  if(how==='won'){Campaign.lesson('field');Campaign.lesson('train');Campaign.nextSteps()?.tally('wins')}
  if(enc?.ref?.campaignStage==='apex'&&enc.bossFell){const q=Campaign.ambition();if(q){W.monsters=W.monsters.filter(m=>m!==enc.ref);q.slain(enc.ref)}}
});
let campaignPollIn=0;
onWorld(()=>{campaignPollIn=0});
Systems.add({name:'campaign guidance',order:{frame:149.5},frame:(d,dt)=>{
  if(G.mode!=='world'||G.modal||G.dead||!P.quests.length||(campaignPollIn-=dt)>0)return;
  campaignPollIn=1;Campaign.ambition()?.poll();Campaign.nextSteps()?.check();
}});
// a realm's crown taken by the Journal's Crown (world/crown.js: a claim yielded or won, or a realm proclaimed) is a ruler's too
worldOn('crown:taken',()=>{const q=Campaign.ambition();if(q?.stage==='recognition'&&q.ambition==='ruler')q.complete()});
