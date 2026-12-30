'use strict';
/* ---------- your armies before a wall and inside one (doc/COMMANDER_DESIGN.md step 2; the owner, 2026-12-29: "Ok" to the Besiege and
   Defend orders) ----------
   Two more of ArmyOrders' kinds (world/armyorders.js), for a companion's party without you.
   besiege: it camps outside a hostile holding's gate (TownWall.camp, as a lord does) and from then on counts its days there
   (p.aim.sd, none while it is not at its camp). The rules are a lord's siege's (world/realms.js): CastlePlan.siegeDays to get ready,
   its might against the walls' (siegeHold) by the dice, the same losses; and your own's (world/siege.js): hunger inside takes a guard
   a day, and the last surrenders. Ready, it storms by itself where it is the stronger (ARMY_SIEGE.dare), else it waits for hunger;
   told to storm (p.aim.storm, the bar's Storm), it does so as soon as it is ready, whatever the odds. Several before one holding are one
   siege, its oldest its lead. Taken: its fate is yours to choose (siege.js showCapture), and they hold it for you.
   defend: it goes into a holding of yours or your realm's (or camps by its gate, no beds left: in at once when a foe marches on it),
   its men on the walls with the garrison (realms.js insideTroops); it rides out at raiders by its homes and, with the lords inside,
   at besiegers they are a match for; outside when a siege is laid, it goes at the besiegers.
   Your own siege there leads: it waits for you, and fights beside you ---------- */
class ArmySiege{
  // (holding t: a foe's to take ('besiege'), yours to hold ('defend'), or just a place to go ('go'))
  static foe(t){return !!t&&!t.gone&&!!t.owner&&hostileTo(t.owner)}
  static yours(t){return !!t&&!t.gone&&!!t.owner&&!hostileTo(t.owner)&&(t.owner==='player'||t.owner===P.fac||t.owner===Crown.rules)}
  static order(t){return this.foe(t)?'besiege':this.yours(t)?'defend':'go'}
  // the armies besieging t, the one there longest first; whether any does
  static camped(p){return p.order==='besiege'&&p.aim?.sd!=null}
  static on(t){for(const id in P.comps){const p=P.comps[id].party;if(p&&this.camped(p)&&p.aim.town===t.name)return true}return false}
  static at(t){return cparties().filter(p=>this.camped(p)&&p.aim.town===t.name).sort((a,b)=>b.aim.sd-a.aim.sd)}
  // your armies inside t; those that sally at its besieger l
  static inside(t){return cparties().filter(p=>p.inside===t.name)}
  static sallies(t,l){return this.inside(t).filter(p=>p.order==='defend'&&!inFight(p)&&armyRelation(p,l)<0)}
  // where army p camps before t: outside a gate (an open place: before its middle), beside its tents' ground there (ARMY_SIEGE.tents px
  // from its fire at most), beside those bound there already (slot, px)
  static camp(p,t,slot=0){const c=TownWall.camp(t,p)||gateGoal(t),g=Router.open(c.x+slot,c.y,p),s=this.ground(p,t,g);if(!s)return{x:g.x,y:g.y};
    const d=Math.hypot(g.x-s.x,g.y-s.y),k=ARMY_SIEGE.tents;if(d<=k)return{x:g.x,y:g.y};const o=Router.open(s.x+(g.x-s.x)*k/d,s.y+(g.y-s.y)*k/d,p);return{x:o.x,y:o.y}}
  // (where its tents stand: the nearest ground to g for them outside the walls, no other army's fire there)
  static ground(p,t,g,key=null){return CampSite.spotNear(t,p.troops.length,key,null,g,(x,y)=>!Retinue.within(t,Math.floor(x/TILE),Math.floor(y/TILE))&&!this.at(t).some(q=>q!==p&&Math.hypot(q.aim.x-x,q.aim.y-y)<ARMY_SIEGE.apart))}
  // (its tents, all its men's, by where it stands, outside the walls: gatefile.js camps; S: your sight)
  static camps(ents,cam,S){for(const p of cparties()){if(!this.camped(p)||p.fight||fightHolds(p)||!S.sees(p.x,p.y))continue;const t=townBy(p.aim.town);if(!t)continue;
    const key='s:'+p.cid+':'+t.name,n=p.troops.length,s=this.ground(p,t,p.aim,key);if(!s)continue;
    const c={key,x:s.x,y:s.y,n,banner:p.banner?()=>p.banner():null,faction:'player',seed:n,o:p,folk:REST.on};CampSite.draw(ents,cam,c);if(CampSite.burning(c,CampSite.layoutOf(c)))GateFile.campOut.set(p,key)}}
  // ---- a siege's days
  static days(t){return CastlePlan.siegeDays(t)}
  static ready(p){const t=townBy(p.aim.town);return !!t&&this.camped(p)&&p.aim.sd>=this.days(t)}
  static might(L){return L.reduce((a,p)=>a+p.power(),0)}
  static odds(t,L=this.at(t)){return this.might(L)/Math.max(1,siegeHold(t))}
  // (how it stands, for its bar)
  static words(p){const t=townBy(p.aim.town);if(!t)return '';const L=this.at(t),o=this.odds(t,L.includes(p)?L:[p]);if(mySiege(t))return 'It waits for your word at the walls';
    return o<ARMY_SIEGE.poor?'Too strong to storm yet':o<ARMY_SIEGE.dare?'A storm could go either way':'Strong enough to storm it'}
  // it pitches camp: the siege begins, and the holding's lords hear of it (as of yours: siege.js)
  static lay(p,t){p.aim.sd=0;const others=this.at(t).length>1;ArmyOrders.news(p,(others?'joins the siege of ':'lays siege to ')+t.name+'. '+(others?'':'Ready to storm in '+this.days(t)+' days.'),'gold');
    W.lords.forEach(l=>{if(!l.dead&&l.fac===t.owner&&l.state!=='siege'&&!l.follow&&!l.with)lordThink(l)})}
  // (a day of every siege of theirs; yours there leads: only its days go by)
  static day(){for(const t of TOWNS)if(this.on(t))this.dayAt(t,this.at(t))}
  static dayAt(t,L){for(const p of L)if(SupplyLines.feed(p,t,p.aim)){p.aim.sd++;compTrain(p.cid,'lead',1)}L=this.at(t);if(!L.length)return;// (hungry: its days stand still, or it lifted the siege: world/supplylines.js)
    if(mySiege(t)||!this.foe(t)||G.capture===t)return;const free=L.filter(p=>!inFight(p));if(free.length<L.length||!free.length)return;
    const sal=lordsInside(t).filter(o=>!o.fight);if(sal.length&&power(sal.flatMap(o=>o.troops))>=.9*this.might(L)){sallyOut(t,sal,L);return}
    siegeHunger(t);const lead=L[0],n=this.days(t);
    if(t.gar<=1&&!sal.length){ArmyOrders.news(lead,'takes '+t.name+': it surrenders!','good');if(plunderLeft(t))P.renown+=5;return this.taken(t,L)}
    if(KeepHold.on(t))return void KeepHold.armyDay(t,L);// (the walls theirs, its keep holding: the stair, world/keephold.js)
    if(lead.aim.sd<n)return;const o=this.odds(t,L);if(o>=ARMY_SIEGE.dare||L.some(p=>p.aim.storm))return this.storm(t);
    if(lead.aim.sd===n)ArmyOrders.news(lead,'is ready before '+t.name+' but '+(o<ARMY_SIEGE.poor?'too weak to storm it':'not sure to win a storm')+'. It waits for hunger: food inside for about '+Math.floor(foodDays(t))+' days.')}
  // the storm, by the dice a lord's is thrown with
  static storm(t){const L=this.at(t).filter(p=>!inFight(p));if(!L.length||G.capture||mySiege(t))return false;const lead=L[0],from={x:lead.x,y:lead.y},arms=enginesBy(lead.aim.sd,SIEGE_ENGINE.lord),foes=siegeDefenders(t).list.length,n0=this.men(L),
      pa=this.might(L)*(.8+Math.random()*.4),pd=siegeHold(t)*(.8+Math.random()*.4),won=pa>pd;
    for(const p of L){p.cull(won?clamp(.1+.5*(pd/pa)**2,.05,.6):.55);compXp(p.cid,won?12+2*foes:6);compTrain(p.cid,'lead',3)}Scars.storm(t,from,arms,won);const lost=n0-this.men(L),fell=lost?lost+(lost===1?' soldier':' soldiers')+' lost':'without a loss';
    if(won&&KeepHold.shut(t)){ArmyOrders.news(lead,'storms the walls of '+t.name+', '+fell+'. Its defenders hold the '+KeepFight.name(t)+': '+KEEP_HOLD.days+' days at most.','good');return true}// (world/keephold.js)
    if(won){ArmyOrders.news(lead,'storms '+t.name+' and takes it, '+fell+'.','good');siegeWon({kind:'siege',ref:t,lords:lordsInside(t)});this.taken(t,L);return true}
    garWorn(t);L.forEach((p,i)=>ArmyOrders.stop(p,i?'':'storms '+t.name+' and is thrown back, '+fell+'. It holds before the walls.','bad'));return true}
  static men(L){return L.reduce((a,p)=>a+p.troops.length,0)}
  // t is theirs: its fate your choice (siege.js showCapture), they in it, to hold it if it stays yours
  static taken(t,L){t.gar=0;G.capWith=null;G.capture=t;for(const p of L){p.order='defend';ArmyOrders.setOut(p,'defend',ArmyOrders.atHold(t))}}
  // ---- a holding defended
  // (a lord's siege of t held, by the dice (realms.js); t fallen to him: those inside cut their way out)
  static held(t){for(const p of this.inside(t)){p.cull(ARMY_SIEGE.held);compXp(p.cid,12);ArmyOrders.news(p,'holds the walls of '+t.name+'. '+ArmyOrders.men(p)+' left.','good')}}
  static fell(t){for(const p of this.inside(t)){p.cull(ARMY_SIEGE.broken);p.leave();ArmyOrders.stop(p,'cuts its way out of '+t.name+' as it falls. '+ArmyOrders.men(p)+' left.','bad')}}
  // (inside t: out again if it is no longer yours, or to camp with no beds for all; else out at raiders by its homes it can beat)
  static guard(p){const t=townBy(p.inside),O=ArmyOrders;if(!this.yours(t)){p.leave();O.stop(p,'leaves '+(t?t.name:'its post')+': not yours to defend now.','bad');return}
    if(besieged(t)||TownWall.shutTo(t))return;const m=O.mind(p),now=Clock.hours();if(m.look>now)return;m.look=now+ARMY_SIEGE.look;if(p.packed){p.packed=false;p.leave();return}
    const f=[...bandits,...W.lords].find(o=>!o.dead&&!o.gone&&!o.inside&&!inFight(o)&&armyRelation(p,o)<0&&this.near(t,o)&&!Waylay.hidden(o)&&o.power()<=p.power());if(f){p.leave();O.news(p,'rides out of '+t.name+' at '+followName(f)+'.')}}
  static near(t,o){return Math.hypot(o.x-t.x,o.y-t.y)<ARMY_SIEGE.far&&LandDefence.homeDist(t,o.x,o.y)<ARMY_SIEGE.out}
  // ---- a lord riding to relieve t, besieged by your armies: at them (true), no gate to get in by (world/brains.js LordBrain)
  static relief(l,t,step){if(!t||!this.on(t)||l.cool>0)return false;const L=this.at(t).filter(p=>!inFight(p)&&armyRelation(l,p)<0);if(!L.length)return false;
    if(SupplyLines.sits(l,L,step))return true;// (too weak for them: he stands on their supply line)
    const p=Spatial.nearest(L,l.x,l.y);if(Math.hypot(p.x-l.x,p.y-l.y)<14){startFight([l],L.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<ARMY_SIEGE.camp));return true}
    return Router.travel(l,{x:p.x,y:p.y},step)}
}
// how the two are carried out (world/armyorders.js ARMY_DO): army p, its aim a, its step sp, go(x, y, step)
Object.assign(ARMY_DO,{
  besiege(p,a,sp,go){const O=ArmyOrders,S=ArmySiege,t=townBy(a.town);if(t&&G.capture===t)return;
    if(!S.foe(t)){if(!S.yours(t))return O.stop(p,'leaves '+(t?t.name+' be: no foe of yours now':'its siege')+'. It holds '+O.place(p.x,p.y)+'.');p.order='defend';return O.setOut(p,'defend',O.atHold(t))}
    const d=Math.hypot(a.x-p.x,a.y-p.y);if(a.sd==null){if(d>ARMY_RULES.at){O.march(p,{x:a.x,y:a.y,tw:t},sp);return}return S.lay(p,t)}
    // (driven off its camp: the siege is lifted till it is back)
    if(d>ARMY_SIEGE.camp){a.sd=null;return O.news(p,'has to leave its camp before '+t.name+'. The siege is lifted.','bad')}
    if(d>6)go(a.x,a.y,sp);O.mind(p).t=Clock.hours()},
  defend(p,a,sp){const O=ArmyOrders,S=ArmySiege,t=townBy(a.town);if(t&&G.capture===t)return;
    if(!S.yours(t))return O.stop(p,(p.campOut?'leaves ':'turns back from ')+(t?t.name:'its post')+': not yours to defend. It holds '+O.place(p.x,p.y)+'.');
    const shut=besieged(t)||TownWall.shutTo(t);if(p.campOut===t.name){if(shut){p.packed=true;p.enter(t,true);O.news(p,'breaks camp and mans the walls of '+t.name+'.','gold')}return}
    // (a siege laid before it came: at the besiegers, if it is a match for them)
    const B=t.besiegers().filter(l=>!inFight(l)&&armyRelation(p,l)<0);
    if(B.length){const l=Spatial.nearest(B,p.x,p.y),dd=Math.hypot(l.x-p.x,l.y-p.y);if(S.might(B)>p.power()*ARMY_RULES.dare)return O.stop(p,'cannot break the siege of '+t.name+': '+followName(l)+' is too strong for it. It holds '+O.place(p.x,p.y)+'.','bad');
      if(dd<14){if(p.cool<=0&&startFight([p],B.filter(o=>Math.hypot(o.x-l.x,o.y-l.y)<ARMY_SIEGE.camp)))p.cool=3;return}O.march(p,{x:l.x,y:l.y},sp);return}
    const g=O.goal(p);if(Math.hypot(t.x-p.x,t.y+12-p.y)>=8&&Math.hypot(g.x-p.x,g.y-p.y)>4){O.march(p,g,sp);return}
    p.enter(t);O.news(p,(p.campOut?'camps by the gate of '+t.name+', no beds inside for its men, ':'is in '+t.name+' ')+'to defend it.','good')}
});
Systems.add({name:'army sieges',order:{day:92},day:()=>ArmySiege.day()});
