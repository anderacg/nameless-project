'use strict';
/* ---------- the beasts' invasions (doc/AMBITION_DESIGN.md §6; the owner, 2026-12-04: "After that you will face the army of monsters
   and beasts which will invade the lands after sometimes"). Numbers: data/crown.js CROWN.invade ----------
   Once you rule (world/crown.js), the first tide comes CROWN.invade.after days after your crowning (Crown.next), then one every
   invade.every days while you rule: a tide (Invasion.tide: its number) comes out of the wilds, from land at least invade.from px from
   every home (none: half as far) and nearest your realm's holdings, invade.bands bands of beasts (W.monsters, each marked m.inv: its tide; m.tgt: the
   holding it marches on), each a kind's band of invade.n, more bands, more beasts and higher levels each tide (grow, lv).
   - a band marches on the holding nearest it, yours and your realm's first, not one it sacked (Invasion.aim), by the roads
     (Router.travel), far from you too (BEAST_MIND.farStep); armies it meets on the way it falls on as any beast (a fight on the map);
     you it falls on as any beast.
   - at the walls it assaults (assault): its strength against the garrison's and the lords' inside (times invade.assault): won, the
     holding is sacked (its garrison cut, its estates burnt, its stores plundered, the lords inside beaten), and it marches on, fewer;
     lost, it is cut down.
   - all its bands gone: the tide is turned (turned: renown, honour with every realm, your lords' regard). ---------- */
const Invasion={
  tide:0,on:0,
  live(n){return W.monsters.filter(m=>m.inv&&m.n>0&&(n==null||m.inv===n))},
  // (where a tide comes from: wild land far from every home, nearest your realm's holdings)
  // (none so far off: half as far)
  gate(){const C=CROWN.invade,mine=TOWNS.filter(t=>!t.gone&&Crown.rules&&realmOf(Crown.rules).holds(t));if(!mine.length)return null;
    for(const far of [C.from,C.from/2]){let best=null,bd=Infinity;
      for(let i=0;i<600;i++){const x=(rint(3,MW-4)+.5)*TILE,y=(rint(3,MH-4)+.5)*TILE;if(![T_OPEN,T_HILL,T_FOREST].includes(terrAt(x,y))||landHold(x,y)||!farFromHomes(x,y,far))continue;
        const t=Spatial.nearest(mine,x,y),d=Math.hypot(t.x-x,t.y-y);if(d<bd&&Router.reach({x,y},t)){bd=d;best={x,y}}}if(best)return best}return null},
  // (a tide comes: its bands, each a kind at its gate, their first aims)
  come(){const C=CROWN.invade,at=this.gate();if(!at)return null;const n=++this.tide,k=n-1,bands=rint(...C.bands)+Math.min(2,k),lv=monLevel0()+C.lv+k*C.grow,made=[];
    for(let i=0;i<bands;i++){const id=C.kinds[rint(0,C.kinds.length-1)],c=C.n[id]||[4,6],a=i/bands*6.283,p0={x:at.x+Math.cos(a)*24,y:at.y+Math.sin(a)*24},{x,y}=terrAt(p0.x,p0.y)!==T_WATER&&Router.reach(p0,at)?p0:at;// (round its gate, on its land)
      const m=asMonster({id,x,y,hx:x,hy:y,lv,n:rint(...c)+k,t:0,a:0,cool:0,inv:n,tgt:null});this.aim(m);W.monsters.push(m);made.push(m)}
    this.on=n;const near=Spatial.nearestHolding(at.x,at.y),tg=[...new Set(made.map(m=>m.tgt).filter(Boolean))];
    worldEvent({text:'A tide of beasts pours out of the wilds beyond '+near.name+': '+made.map(m=>m.n+' '+ST[monOf(m).unit].n.toLowerCase()+(m.n>1?'s':'')).join(', ')+'. They march on '+(tg.join(', ')||'the land')+'.',
      cls:'bad',involved:true,fac:Crown.rules?[Crown.rules]:[],x:at.x,y:at.y,towns:tg.map(townBy).filter(Boolean),past:'a tide of beasts came out of the wilds beyond '+near.name});
    worldEmit('invasion:came',{tide:n,bands:made});return made},
  // (its next holding: the nearest of yours and your realm's it can walk to, then any, none it sacked lately)
  aim(m){const ok=t=>!t.gone&&t.owner&&!Timed.of(t).has('sacked')&&Router.reach(m,t),mine=TOWNS.filter(t=>ok(t)&&Crown.rules&&realmOf(Crown.rules).holds(t)),
      t=Spatial.nearest(mine.length?mine:TOWNS.filter(ok),m.x,m.y);m.tgt=t?t.name:null;return t},
  // (its moment: on to its holding, a band it meets fallen on, you if near; at the walls the assault. True when it falls on you)
  step(m,d){if(inFight(m))return false;m.cool=Math.max(0,m.cool-d);let t=townBy(m.tgt);if(!t||t.gone||!t.owner||Timed.of(t).has('sacked'))t=this.aim(m);if(!t)return false;
    const g=gateGoal(t);if(Math.hypot(g.x-m.x,g.y-m.y)<14)return this.assault(m,t),false;
    MapFlight.wing(m,false);if(!Router.travel(m,{x:g.x,y:g.y,tw:t},moveStep(Speed.pace('beast')*.8,d))){m.tgt=null;return false}
    {const b=beastMeets(m);if(b){startFight([asMonster(m)],[b]);return false}}
    if(Math.hypot(P.x-m.x,P.y-m.y)<(WORLD_BATTLE.on?worldBattleReach(m):10)&&TravelAwareness.sees(m)&&m.cool<=0&&G.encCool<=0&&!G.modal){startMonster(m);return true}
    return false},
  // (at the walls: its strength against the garrison's and the lords' inside)
  assault(m,t){const C=CROWN.invade,pa=monPower(m)*(.8+Math.random()*.4),pd=power(garList(t).concat(insideTroops(t)))*C.assault*(1+.15*(wallOf(t)-t.T.wall0))*(.8+Math.random()*.4),nm=ST[monOf(m).unit].n.toLowerCase()+'s';
    if(pa>pd){Timed.of(t).set('sacked',15);burnEstates(t,1);sackStock(t,.4,.2);t.gar=Math.max(1,Math.round(t.gar*.3));lordsInside(t).forEach(o=>cull(o,.5));asMonster(m).removeAny(Math.ceil(m.n*clamp(pd/pa,.1,.6)));m.pw=0;
      worldEvent({text:'The '+nm+' break into '+t.name+' and ravage it.',cls:'bad',x:t.x,y:t.y,fac:[t.owner],towns:[t],involved:!!Crown.rules&&realmOf(Crown.rules).holds(t),past:'beasts ravaged '+t.name});m.tgt=null;if(m.n<=0)this.gone(m)}
    else{t.gar=Math.max(1,Math.round(t.gar*(1-.3*pa/Math.max(1,pd))));worldEvent({text:'The '+nm+' are cut down at the walls of '+t.name+'.',cls:'good',x:t.x,y:t.y,fac:[t.owner],towns:[t],past:'beasts were cut down at the walls of '+t.name});this.gone(m)}},
  gone(m){W.monsters=W.monsters.filter(x=>x!==m)},
  // (all its bands gone: the tide turned; you ruling, your renown, honour with every realm, your lords' regard)
  turned(){const R=CROWN.invade.reward,n=this.on;this.on=0;worldEvent({text:'The tide of beasts is turned. The land breathes again.',cls:'good',involved:true,past:'the tide of beasts was turned'});
    if(Crown.rules){P.renown+=R.renown;FIDS.forEach(g=>addHonor(g,R.honor,true));Crown.lords().forEach(l=>changeRel(l,R.rel,'the beasts were turned back'))}worldEmit('invasion:turned',{tide:n})},
  // ---- each day: a tide due comes; the one out, turned when its last band is gone
  day(){if(this.on&&!this.live(this.on).length)this.turned();
    if(Crown.rules&&Crown.next!=null&&G.day>=Crown.next){Crown.next=G.day+rint(...CROWN.invade.every);this.come()}},
  save(){return this.tide?{tide:this.tide,on:this.on}:null},
  load(v){this.tide=v?.tide||0;this.on=v?.on||0}
};
onWorld(()=>{Invasion.tide=0;Invasion.on=0});
Systems.add({name:'invasion',order:{day:62},day:()=>Invasion.day()});
Saves.add({key:'invasion',order:347,defaults:null,save:()=>Invasion.save(),load:v=>Invasion.load(v)});
