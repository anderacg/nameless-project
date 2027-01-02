'use strict';
/* ---------- sieges, raids, conquest and its consequences ---------- */
// P.siege = {town, days}: your camp outside a hostile holding. Ladders after LADDER_DAYS let you assault; a ram after RAM_DAYS
// weakens the walls; from STARVE_DAY on the garrison starves, and a garrison of one surrenders.
// Holdings carry: sacked / raided / turmoil (the day each ends). Holdings you own have owner 'player'.
const LADDER_DAYS=2,RAM_DAYS=4,STARVE_DAY=6;
// (your camp's trebuchets by its day: the first after SIEGE_ENGINE.days, one more each .more days, .most at most: battle/siegeworks.js)
const enginesBy=(d,o=SIEGE_ENGINE)=>{const E=SIEGE_ENGINE;return E.on&&d>=o.days?Math.min(E.most,1+Math.floor((d-o.days)/o.more)):0};// (the trebuchets a siege of d days has built: yours; a lord's, o SIEGE_ENGINE.lord, sooner: his realm's engineers, for he storms on day 4 before stone and 5 before great walls, realms.js, 2026-12-28)
const siegeEngines=t=>{const s=mySiege(t);return s?enginesBy(s.days):0};
// Any holding with walls (a palisade or better: wallOf) is taken by siege: a camp, ladders, then the assault. One without walls
// (a village that never built them, or a castle whose walls were breached) is raided or seized outright.
const walled=t=>t.walled();// (the old names: holdings.js Holding)
// P.raid = {town, t}: your band plundering an unwalled holding; it takes RAID_TIME on the map and the holding is closed meanwhile
const RAID_TIME=DAY*.5;
const until=(t,k)=>Timed.of(t).has(k);// (the old name: timed.js)
const ruined=t=>t.ruined();
// (a holding lying sacked or raided has nothing left: no sack gold, no raid, no renown for taking it or for its surrender (it was
// sacked, left with one guard, taken and sacked again the same day, each time for the whole of it). once false: as before)
const PLUNDER={once:true},plunderLeft=t=>!(PLUNDER.once&&t.ruined()),sackGold=t=>plunderLeft(t)?Math.round(t.T.sack*(1+G.day/50)):0;
// a fief pays its taxes (people x tax rate x prosperity) and market dues; its land feeds it through the economy
const fiefIncome=t=>t.fiefIncome();
const playerFiefs=()=>TOWNS.filter(t=>t.owner==='player');
// (whom you fight at holding t: its realm, or, a free folk's (no realm: a hamlet), its folk themselves while they remember you
// attacked them (t.angry: the day they forgive it); and what its holder is called)
const FREE_FOE={days:60,honor:3,rep:40};
// (you turn on a free folk's holding: hostile a while, every realm thinking less of you)
function provokeFolk(t){t.angry=G.day+FREE_FOE.days;FIDS.forEach(g=>addHonor(g,-FREE_FOE.honor,true));log('You turn your band against the free folk of '+t.name+'. Every realm thinks less of you.','bad','war')}
// (n of holding t's guards slain by you: its realm, or its free folk, hostile the longer (realms.js Realm.avenge); in words)
function avengeGuards(t,n){if(t.owner)return realmOf(t.owner).avenge(n);if(!n||!foeAt(t))return '';t.angry=hostileLonger(t.angry,n);return ' The free folk of '+t.name+' will be hostile to you until day '+t.angry+'.'}
const foeAt=t=>t.owner?hostileTo(t.owner):(t.angry||0)>G.day;
const holderN=t=>t.owner&&FACS[t.owner]?'the '+FACS[t.owner].n:'the free folk of '+t.name;
const fiefCap=t=>t.garCap();
const siegeDefenders=t=>t.defenders();
// the defenders who fell in a fight at the walls you did not win (n of them): the garrison and each lord's men inside, by their
// share of the walls' men (the garrison never below one)
function siegeFallen(t,n){const def=siegeDefenders(t),tot=def.list.length;if(!tot||!(n>0))return;const f=Math.min(1,n/tot);
  t.gar=Math.max(1,t.gar-Math.round(t.gar*f));
  def.lords.forEach(l=>{for(let i=Math.round(l.troops.length*f);i>0&&l.troops.length;i--)l.remove(l.troops[Math.floor(Math.random()*l.troops.length)],1)})}
const siegeLordsAt=t=>t.besiegers();
const myRaid=t=>P.raid&&P.raid.town===t.name?P.raid:null;
const closedNow=t=>t.closed();
const mySiege=t=>P.siege&&P.siege.town===t.name?P.siege:null;
const siegeLv=t=>t.siegeLv();

/* the siege panel */
function openSiege(t){G.lastTown=t;P.tx=null;G.chase=null;G.bes=t;G.mode='besiege';showSiege()}
// a friendly holding under siege by a lord: you may attack the besiegers, nothing else
function showBlockade(t){
  G.bes=t;G.lastTown=t;P.tx=null;G.chase=null;G.mode='besiege';const ls=siegeLordsAt(t),f=FACS[t.owner];
  showPanel('<div class="top"><h2>'+t.name+' is under siege</h2><span class="muted">'+cap1(t.label)+' of the <span style="color:'+f.col+'">'+f.n+'</span></span></div>'+
    '<p>'+ls.map(l=>lordName(l)+' of the '+FACS[l.fac].n+' ('+l.troops.length+' soldiers, power '+l.power()+')').join(' and ')+' '+(ls.length>1?'surround':'surrounds')+' the walls.</p>'+
    '<p class="bad">The gates are barred. No trade, no recruits, no work and no rest until the siege is broken.</p><p>Your power <strong>'+partyPower()+'</strong>.'+(t.owner==='player'?' This is your fief.':' Breaking the siege earns the thanks of '+t.name+' and the '+f.n+'.')+'</p>'+
    '<div class="lab" style="margin-top:6px">Break the siege</div><p class="muted" style="font-size:13px">Fight the besiegers. The garrison'+(lordsInside(t).length?' and '+lordsInside(t).map(l=>lordName(l)).join(' and '):'')+' sally out beside you.</p>'+
    '<div class="btns">'+ls.map((l,i)=>'<button class="btn'+(i?'':' primary')+'" type="button" data-act="sg-relieve" data-arg="'+i+'"'+(P.fac&&P.fac===l.fac?' disabled title="Your employer"':'')+'>Attack '+lordName(l)+(hostileTo(l.fac)?'':' (the '+FACS[l.fac].n+' turns hostile)')+'</button>').join('')+'</div>'+
    joinHtml(t)+nav(null,['sg-leave',null,'Leave']));
}
// joining a siege: storm the walls beside the besiegers of a realm you are not hostile to (not your employer's holding);
// the owner turns hostile, and if you win, the realm that led the siege may have it
const joinFacs=t=>[...new Set(siegeLordsAt(t).filter(l=>!hostileTo(l.fac)).map(l=>l.fac))].filter(f=>f!==t.owner&&P.fac!==t.owner);
function joinHtml(t){const fs=joinFacs(t);if(!fs.length)return '';const no=troopCount()<3?'Need 3 troops':'';
  return '<div class="lab" style="margin-top:6px">Join the siege</div><p class="muted" style="font-size:13px">Storm the walls of '+t.name+' beside the besiegers.'+(hostileTo(t.owner)?'':' The '+FACS[t.owner].n+' turns hostile for '+HOSTILITY.siege.days+' days (−'+HOSTILITY.siege.honor+' honor).')+' Win, and the realm that led the siege will pay you to hand it over.</p><div class="btns">'+
    fs.map(f=>'<button class="btn" type="button" data-act="sg-join" data-arg="'+f+'"'+(no?' disabled title="'+no+'"':'')+'>Storm it with the '+FACS[f].n+'</button><button class="btn" type="button" data-act="sg-join-auto" data-arg="'+f+'"'+(no?' disabled':'')+'>(auto)</button>').join('')+'</div>'}
// your raid in progress
function showRaid(t){
  const r=myRaid(t);G.bes=t;G.mode='besiege';
  showPanel('<div class="top"><h2>Raiding '+t.name+'</h2><span class="muted">'+Math.round(r.t/RAID_TIME*100)+'% plundered</span></div><p>Your band is emptying barns and driving off the herds. Stay close until it is done, or take what you have and go. '+cap1(holderN(t))+(t.owner?' may send help.':' fight for their homes.')+'</p>'+
    '<div class="btns"><button class="btn primary" type="button" data-act="sg-wait">Keep raiding</button><button class="btn" type="button" data-act="sg-stopraid">Stop and leave with what you have</button></div>');
}
// arriving at a holding: its gates, a siege or a blockade; k: at which of its places (world/holdspots.js: a shop's building, or 'keep'
// its centre, as arriving there is while its places stand on the map, HOLD_SPOTS.on)
function approachHolding(t,k=HOLD_SPOTS.on?'keep':null,go){Discovery.meet(t);if(foeAt(t))openSiege(t);else if(closedNow(t))showBlockade(t);else{const g=Gates.admits(t);if(!g.ok)return Gates.showGate(t,g,go);if(Retinue.asks(t)&&!P.retinue)return Retinue.show(t,k,'gate');enterTown(t,k)}}// (a gate that will not have you yet: world/gates.js)
function showSiege(msg){
  const t=G.bes;if(myRaid(t))return showRaid(t);if(KeepFight.of(t))return KeepFight.show(msg);// (its walls yours, its keep held: world/keepfight.js)
  const f=FACS[t.owner],s=mySiege(t),village=!walled(t),def=siegeDefenders(t),lv=siegeLv(t),ep=rating(def.list,lv),pp=Math.round(RankWorth.mine()),r=ep/Math.max(1,pp);
  const threat=r<.6?'<span class="good">Easy</span>':r<1?'<span class="gold">Even</span>':r<1.5?'<span class="bad">Risky</span>':'<span class="bad">Deadly</span>';
  const btn=(act,label,why,primary)=>'<button class="btn'+(primary?' primary':'')+'" type="button" data-act="'+act+'"'+(why?' disabled title="'+why+'"':'')+'>'+label+(why?', '+why:'')+'</button>';
  const armies=ArmySiege.at(t);
  let body='<p class="muted">'+(f?'Held by the <span style="color:'+f.col+'">'+f.n+'</span>':'Held by no realm: its free folk')+'. '+(f?'Garrison ':'Militia ')+t.gar+(def.lords.length?', and '+def.lords.map(l=>lordName(l)).join(' and ')+' with '+def.lords.reduce((a,l)=>a+l.troops.length,0)+' soldiers':'')+'.'+
    (wallOf(t)?' '+WALL_N[wallOf(t)]+' make every defender as strong as level '+lv+'.':' It has no walls.')+(Scars.line(t)?' <span class="gold">'+Scars.line(t)+'</span>':'')+'</p><p>Defenders\' power <strong>'+ep+'</strong> vs yours <strong>'+pp+'</strong> (ranks and gear counted), threat <strong>'+threat+'</strong></p>'+(armies.length?'<p class="gold">'+armies.map(p=>ArmyOrders.name(p)+', '+ArmyOrders.men(p)).join('; ')+': before the walls, day '+armies[0].aim.sd+'. They storm beside you.</p>':''),btns='';
  if(!t.owner&&!foeAt(t)){
    body+='<p>The free folk of '+t.name+' are no one’s subjects. Attacking them costs '+FREE_FOE.honor+' honor with every realm, and they will not forget it.</p>';
    btns=btn('sg-declare','Attack '+t.name,'');
  }else if(!foeAt(t)){
    body+='<p>The '+f.n+' is not your enemy. Attacking '+t.name+' makes them hostile for '+HOSTILITY.siege.days+' days and costs '+HOSTILITY.siege.honor+' honor with them.</p>'+(P.fac===t.owner?'<p class="bad">You serve the '+f.n+'. You cannot attack your employer\'s holdings.</p>':'');
    btns=btn('sg-declare','Attack '+t.name,P.fac===t.owner?'Your employer':'');
  }else if(village){
    body+='<p>'+t.name+' has no walls. You can raid it for food and coin, or seize it outright. Either way, its people will hate you.</p>';
    const noRaid=troopCount()<3?'Need 3 troops':plunderLeft(t)?'':'Plundered already';
    btns=btn('sg-raid','Raid',noRaid,true)+btn('sg-raid-auto','Raid (auto)',noRaid)+btn('sg-assault','Seize it',troopCount()<3?'Need 3 troops':'')+btn('sg-auto','Seize (auto)',troopCount()<3?'Need 3 troops':'');
  }else if(!s){
    body+='<p>Make camp outside the walls. Your band builds ladders in '+LADDER_DAYS+' days, a ram in '+RAM_DAYS+' and a trebuchet in '+SIEGE_ENGINE.days+' (one more every '+SIEGE_ENGINE.more+' days after, '+SIEGE_ENGINE.most+' at most). Its stores hold food for about '+foodDays(t)+' days; then the garrison starves. The '+f.n+' will send its lords to break the siege.</p>';
    btns=btn('sg-camp','Make siege camp',troopCount()<5?'Need 5 troops':'',true);
    body+=joinHtml(t);
  }else{
    body+='<p>Day '+s.days+' of the siege. '+(s.days>=RAM_DAYS?'Ladders and a ram are ready.':s.days>=LADDER_DAYS?'Ladders are ready. The ram needs '+(RAM_DAYS-s.days)+' more days.':'Ladders need '+(LADDER_DAYS-s.days)+' more days.')+
      (siegeEngines(t)?' '+(siegeEngines(t)>1?siegeEngines(t)+' trebuchets stand':'A trebuchet stands')+' ready to batter the walls.':s.days>=RAM_DAYS&&SIEGE_ENGINE.on?' A trebuchet needs '+(SIEGE_ENGINE.days-s.days)+' more days.':'')+
      (foodStock(t)<=0?' The garrison is starving.':' Food inside for about '+foodDays(t)+' more days.')+' Walking away from the walls lifts the siege.</p>'+SupplyLines.page(s,t);
    const no=s.days<LADDER_DAYS?'No ladders yet':'';
    btns=btn('sg-assault','Assault the walls',no,true)+btn('sg-auto','Assault (auto)',no)+btn('sg-wait','Wait in camp')+btn('sg-lift','Lift the siege');
    body+=joinHtml(t);
  }
  // (its prison, from outside the walls: world/prisons.js)
  if(t.owner&&hostileTo(t.owner)){const n=Prisons.of(t.name).length+Prisons.quests(t).length;btns+=btn('sg-prison','The prison'+(n?' ('+n+' held)':''))}
  showPanel('<div class="top"><h2>'+(s?'Siege of ':'')+t.name+'</h2><span class="muted">'+cap1(t.label)+', '+P.gold+' gold</span></div>'+body+(msg?'<p class="gold">'+msg+'</p>':'')+
    '<div class="btns">'+btns+'</div>'+(s?'':nav(null,['sg-leave',null,'Leave'])));
}
// with: the realm whose siege you join (its besiegers fight beside you; it may have the holding)
function startAssault(t,kind,auto,with_){
  // (kept: those of them kept back in its keep, not on its walls today: world/keepfight.js)
  const def=siegeDefenders(t),lv=siegeLv(t),kept=kind==='siege'?KeepFight.reserve(t,def.list):[],list=kept.length?KeepFight.less(def.list,kept):def.list;G.capWith=with_||null;G.enc={kind,ref:t,list,lv,lords:def.lords};if(kept.length)G.enc.kept=kept;G.enc.allies=[...nearAllies(G.enc),...ArmySiege.at(t).filter(p=>!inFight(p)).map(forceOf)];G.enc.foes=nearFoes(G.enc);
  if(auto)return autoResolve();startBattle({enemies:list,tournament:false,lv,deploy:true});
}
function siegeAct(a,arg){
  if(!a.startsWith('sg-'))return false;
  const t=G.bes;if(G.mode!=='besiege'||!t)return true;
  if(a==='sg-leave'||a==='sg-wait'){G.mode='world';hidePanel();return true}
  if(a==='sg-prison'){Prisons.outside(t);return true}
  if(a==='sg-back'){showSiege();return true}
  if(a==='sg-relieve'){const l=siegeLordsAt(t)[+arg];if(l){realmOf(l.fac).provoke('relieve');startEncounter({kind:'lord',ref:l,list:l.troops.slice()})}return true}
  if(a==='sg-stopraid'&&myRaid(t)){finishRaid(t,myRaid(t).t/RAID_TIME);G.mode='world';hidePanel();return true}
  if((a==='sg-join'||a==='sg-join-auto')&&joinFacs(t).includes(arg)&&troopCount()>=3){
    if(realmOf(t.owner).provoke('siege'))log('You join the '+FACS[arg].n+' against '+t.name+'. The '+FACS[t.owner].n+' is now hostile.','bad','war');
    startAssault(t,'siege',a==='sg-join-auto',arg);return true}
  if(a==='sg-declare'&&!t.owner){provokeFolk(t);showSiege();return true}
  if(a==='sg-declare'&&P.fac!==t.owner){realmOf(t.owner).wrath('siege',true);log('You turn your band against '+t.name+'. The '+FACS[t.owner].n+' is now hostile.','bad','war');showSiege();return true}
  if(!foeAt(t))return true;
  if(a==='sg-camp'&&walled(t)&&troopCount()>=5){P.siege={town:t.name,days:ArmySiege.at(t)[0]?.aim.sd||0};log('You make camp outside '+t.name+'. '+(KeepHold.yours(t)?'Your army has its walls: its '+KeepFight.name(t)+' is yours to take.':P.siege.days?'Your army’s siege is yours to lead.':'The siege begins.'),'gold','war');
    W.lords.forEach(l=>{if(!l.dead&&l.fac===t.owner&&l.state!=='siege')lordThink(l)});showSiege();return true}
  if(a==='sg-lift'){P.siege=null;log('You lift the siege of '+t.name+'.',undefined,'war');G.mode='world';hidePanel();return true}
  if((a==='sg-assault'||a==='sg-auto')&&(!walled(t)?troopCount()>=3:(mySiege(t)||{days:0}).days>=LADDER_DAYS)){startAssault(t,'siege',a==='sg-auto');return true}
  if((a==='sg-raid'||a==='sg-raid-auto')&&!walled(t)&&troopCount()>=3&&plunderLeft(t)){startAssault(t,'raid',a==='sg-raid-auto');return true}
  return true;
}
// (its stores empty, a day of siege takes a guard: yours, or your companions' armies': armysiege.js)
function siegeHunger(t){if(foodStock(t)<=0&&t.gar>1){t.gar--;worldEvent({text:'The garrison of '+t.name+' starves. '+t.gar+' defenders left.',involved:true,news:['starving',t,{town:t.name,fac:t.owner}]})}}// (your siege: at once, and news for the rest: worldlog.js)
// the day in camp: build, starve them out, and accept a surrender
function siegeDay(){
  const s=P.siege;if(!s)return;const t=townBy(s.town);
  if(Captivity.held||!troopCount()){P.siege=null;log('The siege'+(t?' of '+t.name:'')+' is over: no one is left to keep it.','bad','war');return}// (taken, or alone: it built on and could surrender to its own prisoner)
  if(!t||!foeAt(t)){P.siege=null;log('The siege ends: '+(t?t.name+' is no longer held by your enemies.':''),undefined,'war');return}
  const fed=SupplyLines.yourDay(s,t);// (your camp's food: a hungry band builds nothing that day, world/supplylines.js)
  if(fed){s.days++;train('eng',4);if(Math.random()<.1*skill('eng')){s.days++;log('Your engineers work fast at '+t.name+'.','good','war')}}
  if(fed&&s.days===LADDER_DAYS)log('Ladders are ready at '+t.name+'. You can assault the walls.','gold','war');
  if(fed&&s.days===RAM_DAYS)log('Your ram is built. The walls of '+t.name+' will not hold as well.','gold','war');
  {const E=SIEGE_ENGINE;if(fed&&E.on&&s.days>=E.days&&(s.days-E.days)%E.more===0&&(s.days-E.days)/E.more<E.most)log((s.days===E.days?'A trebuchet is built':'Another trebuchet is built')+' before '+t.name+'. Its stones will bring the walls down.','gold','war')}
  siegeHunger(t);
  KeepFight.day(t);// (its keep's holders, as hunger left them)
  if(t.gar<=1&&!siegeDefenders(t).lords.length){log(t.name+' surrenders!','good','war');if(plunderLeft(t))P.renown+=5;G.capture=t;t.gar=0}
}
// won the assault or raid (from concludeEncounter); returns a line for the victory panel
// (slain: those of them who fell; the walls of a holding you besiege won, those left may shut themselves in its keep: world/keepfight.js)
function siegeWon(e,slain){
  const t=e.ref,keep=KeepFight.holders(e,slain);if(!keep)(e.lords||[]).forEach(l=>{if(!l.dead){defeatLord(l,true);log(lordName(l)+' is beaten inside the walls of '+t.name+'.','good','war')}});
  if(e.kind==='raid')return startRaid(t);
  if(e.auto)Scars.storm(t,P,siegeEngines(t),true);
  if(keep)return KeepFight.shut(e,keep);
  t.gar=0;G.capture=t;return ' The gates of '+t.name+' are open. Decide its fate.';
}
// the militia is beaten: the plundering starts, and the village's people and lords know who is doing it
function startRaid(t){
  if(!t.owner){P.raid={town:t.name,t:0};t.gar=0;P.siege=null;addRep(t.name,-FREE_FOE.rep,true);return ' The militia of '+t.name+' is broken. Your band starts plundering; it takes half a day, and you must stay close. Reputation there −'+FREE_FOE.rep+'.'}
  P.raid={town:t.name,t:0};t.gar=0;P.siege=null;addRep(t.name,-25,true);addHonor(t.owner,-10,true);FIDS.forEach(g=>{if(g!==t.owner)addHonor(g,-2,true)});
  W.lords.forEach(l=>{if(!l.dead&&l.fac===t.owner&&l.state!=='siege')lordThink(l)});
  return ' The militia of '+t.name+' is broken. Your band starts plundering; it takes half a day, and you must stay close. Reputation there −25, honor with the '+FACS[t.owner].n+' −10.';
}
// each moment on the map: plunder on, or give up if you walk away
function raidTick(d){
  const r=P.raid;if(!r)return;const t=townBy(r.town);if(!t){P.raid=null;return}
  if(Math.hypot(P.x-t.x,P.y-t.y)>worldBattleReach(t)+WORLD_SCALE.war.raidLeash){finishRaid(t,r.t/RAID_TIME);return}
  r.t+=d;if(r.t>=RAID_TIME)finishRaid(t,1);
}
// the loot, by how much of the raid you finished; a full raid burns the herds and counts for quests
function finishRaid(t,f){
  f=clamp(f,0,1);P.raid=null;
  ensureEcon(t);const tk=(g,n)=>{n=Math.min(n,t.stock[g]||0);const k=invAdd('good',g,n);t.stock[g]-=n;return k};
  const food=tk('grain',Math.round(rint(10,18)*f))+tk('meat',Math.round(rint(4,10)*f))+tk('cheese',Math.round(rint(0,6)*f)),gold=Math.round((rint(40,80)+G.day)*f);
  t.pop=Math.max(10,Math.round(t.pop*(1-.1*f)));for(const g of FOODS)t.stock[g]=Math.round((t.stock[g]||0)*(1-.4*f));P.gold+=gold;P.morale=clamp(P.morale+5*f,0,100);
  if(f>=.5)W.critters=W.critters.filter(c=>c.home!==t.name);
  Timed.of(t).set('raided',12);const burnt=f>=1?burnEstates(t,1):[];worldEmit('holding:raided',{town:t});worldEvent({involved:true,was:false,heard:['raid',t]});// (the bus: news.js; yours, heard already)
  if(f>=1){log('You raid '+t.name+' to the ground: '+food+' food and '+gold+' gold'+(burnt.length?', and burn its '+burnt.join(' and '):'')+'. Its people will not forget.','bad','war');worldEmit('holding:razed',{town:t})}
  else log('You break off the raid of '+t.name+' with '+food+' food and '+gold+' gold.','bad','war');
}

/* the fate of a captured holding */
function showCapture(){
  const t=G.capture;G.mode='capture';const f=FACS[t.owner],lead=P.fac||G.capWith,emp=lead&&FACS[lead],led=!P.fac&&!!G.capWith,loot=sackGold(t);
  const opt=(act,title,sub)=>'<div class="row"><div class="info"><strong>'+title+'</strong><small>'+sub+'</small></div><div class="acts"><button class="btn sm" type="button" data-act="'+act+'">Choose</button></div></div>';
  showPanel('<div class="top"><h2>'+t.name+' has fallen</h2><span class="muted">'+cap1(t.label)+(f?' of the '+f.n:' of the free folk')+'</span></div><p>Your soldiers hold the gates. The people of '+t.name+' wait to learn what you will do.</p>'+
    opt('cap-peace',emp?'Take it in peace for the '+emp.n:'Take it in peace and rule it','No looting. Other factions respect your restraint (+3 honor). '+(emp?(led?'The '+emp.n+', who led the siege, pays you and it becomes their fief.':'Your employer rewards you and it becomes their fief.'):'It becomes your fief: about '+taxOf(t)+' gold a day in taxes, but every faction hostile to you will want it.'))+
    opt('cap-sack',emp?'Sack it, then hand it over':'Sack it, then rule it',(loot?'About '+loot+' gold and goods.':'It was plundered already: no gold, and what goods are left.')+' Reputation there −40 and −10 in nearby holdings, −6 honor with every faction. The town lies ruined for 20 days.')+
    opt('cap-leave','Sack it and leave','Take the loot and go. '+cap1(holderN(t))+(f?' keeps':' keep')+' a ruined, empty '+t.label+'.')+
    (emp?opt('cap-keep','Keep it for yourself',led?'The '+emp.n+' led the siege and will resent it: −15 honor with them.':'Break your contract with the '+emp.n+': −30 honor with them, and they turn hostile for 30 days.'):''));
}
function captureAct(a){
  if(!a.startsWith('cap-'))return false;
  const t=G.capture;if(G.mode!=='capture'||!t)return true;
  const prev=t.owner,sack=a==='cap-sack'||a==='cap-leave',lines=[];
  const fresh=plunderLeft(t);G.capture=null;if(P.siege?.town===t.name)P.siege=null;breach(t);if(fresh)P.renown+=t.T.renown;
  if(prev&&prev!=='player')realmOf(prev).wrath('capture');
  if(sack){const loot=sackGold(t);P.gold+=loot;if(fresh)P.morale=clamp(P.morale+12,0,100);
    let got=sackStock(t,.5,.3,true);
    addRep(t.name,-40,true);TOWNS.forEach(o=>{if(o!==t&&Math.hypot(o.x-t.x,o.y-t.y)<WORLD_SCALE.law.siegeOutrage*TILE)addRep(o.name,-10,true)});FIDS.forEach(g=>addHonor(g,-6,true));
    Timed.of(t).set('sacked',20);const burnt=burnEstates(t,2);lines.push('You sack '+t.name+': '+loot+' gold and '+got+(burnt.length?'. Your soldiers burn its '+burnt.join(' and '):'')+'. Word spreads of what you did.');mood('ransom')}
  else{addRep(t.name,-5,true);FIDS.forEach(g=>{if(g!==prev)addHonor(g,3,true)});lines.push('You spare '+t.name+'. Even your enemies speak of your restraint.')}
  if(a==='cap-leave'){t.gar=1;lines.push('You leave the '+t.label+' to '+(prev&&FACS[prev]?'the '+FACS[prev].n:'its folk')+', empty and burning.');worldEvent({involved:true,was:false,news:['raid',t,{town:t.name}]})}// (sacked, not taken: talk of a raid, yours)
  else{
    const lead=P.fac||G.capWith;let to=lead&&a!=='cap-keep'?lead:'player';
    if(a==='cap-keep'&&!P.fac&&G.capWith){addHonor(G.capWith,-15,true);lines.push('You keep it for yourself. The '+FACS[G.capWith].n+', who led the siege, will not forget it.')}
    if(a==='cap-keep'&&P.fac&&P.fac!==Crown.rules){const e=P.fac;P.fac=null;realmOf(e).wrath('traitor');lines.push('You keep it for yourself. The '+FACS[e].n+' calls you a traitor.')}
    if(to!=='player'&&to===Crown.rules)lines.push(t.name+' is your realm\'s now.');else if(to!=='player'){const pay=t.T.handover;P.gold+=pay;addHonor(to,15,true);lines.push('The '+FACS[to].n+' takes '+t.name+' and pays you '+pay+' gold.')}
    else lines.push(t.name+' is your fief now. Garrison it from the Fief tab when you enter.');
    t.owner=to;t.gar=to==='player'?2:4;Timed.of(t).set('turmoil',10);
    // (your conquest proclaimed: your band named as the taker, in the name of the realm it goes to; yours, so heard already)
    worldEvent({involved:true,was:false,news:['fell',t,{town:t.name,fac:to,by:bandName(),sacked:sack?1:0}]});
    W.lords.forEach(o=>{if(!o.dead&&o.tgt===t.name)lordThink(o)});
    if(prev&&prev!=='player'&&!fiefsOf(prev).length)fallFaction(prev,t,true);
  }
  G.capWith=null;
  lines.forEach(l=>log(l,'gold'));
  showPanel('<h2>'+t.name+'</h2><p>'+lines.join(' ')+'</p>'+nav(null,['cont',null,'Continue']));G.mode='dialog';updateHUD(true);
  return true;
}
// fiefs pay every day; a weekly note in the log
// sacking: the soldiers carry off the most valuable stock, the rest of share is burned; people flee or die (economy.js Economy sack)
const sackStock=(t,share,killed,mine)=>Economy.of(t).sack(share,killed,mine);
function fiefDay(){
  const fs=playerFiefs();if(!fs.length)return;train('stew',1.5*fs.length);const g=fs.reduce((a,t)=>a+fiefIncome(t),0);P.gold+=g;P.fiefWeek=(P.fiefWeek||0)+g;
  if(Clock.every(7)){log('Your fiefs paid '+P.fiefWeek+' gold this week'+(P.tradeWeek?', and their caravans '+P.tradeWeek+' more':'')+'.','gold');P.fiefWeek=0;P.tradeWeek=0}
}
onAct('sg-',siegeAct);onAct('cap-',captureAct);
// its work in the world's day and frame (core/systems.js) (a capture waiting opens before anything else moves)
Systems.add({name:'capture',order:{frame:20},frame:()=>{if(G.capture&&!G.modal){showCapture();return true}},ends:true});
Systems.add({name:'raids',order:{frame:30},frame:raidTick});
Systems.add({name:'sieges',order:{day:90},day:siegeDay});
Systems.add({name:'fiefs',order:{day:200},day:fiefDay});
