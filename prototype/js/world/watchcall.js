'use strict';
/* ---------- the watch called to a fight (the owner, 2026-12-30: "The guards near by should not teleport to the location directly, they
   should walk and join from their position", "teleport happen when i start attacking other guards"; data/wallwatch.js GUARD_TALK.hear) ----------
   A holding's watch goes on through a fight on the map: those not in it are drawn where they are and keep to their posts (was: all of
   them forgotten as a fight began, gone from the map, and stood up afresh at their posts, a patrol anywhere on its round, once it was over).
   Turn on some of them and the others on the ground near by hear it, the nearest first: each stops and looks, then runs in from where he
   stands, a man of the fight from there (join: his unit made at his own feet), and after it he fares as any of its guards (guardtalk.js
   fell). Those up on a balcony, a tower or a wall
   and those indoors come too (the owner, 2027-01-02: "Guard at balcony or in the building not join the fight"): a bowman in reach shoots from
   up there, the others come down and out at the door. None for a man attacked up on a wall: he is fought alone, one man. One who has no way to it (a shut gate between) keeps his post ---------- */
class WatchCall{
  // (fight b of guards began: who will come, each with the s he sets off at)
  static begin(b,a){const X=GUARD_TALK.hear,e=G.enc,t=e?.kind==='guards'&&townBy(e.ref.town);if(!X.on||!t||e.ref.alone)return null;
    const c=e.ref,at=o=>X.first+Math.hypot(o.x-c.x,o.y-c.y)/X.pace,L=[...WatchCall.near(t,c).map(m=>({m,at:at(m)})),...WatchCall.above(t,c).map(q=>({...q,at:at(q.m)})),...WatchCall.indoors(t,c).map((q,i)=>({...q,at:X.wake+at(q.p.foot)+i*X.apart}))];
    return L.length?b.watchCall=new WatchCall(b,a,t,L):null}
  // (t's men in no fight, none of yours, within hearing of point c, the nearest first)
  static heard(t,c,f){const X=GUARD_TALK.hear,d=m=>Math.hypot(m.x-c.x,m.y-c.y);
    return [...TownWatch.men(t),...(WallWatch.of.get(t)?.men||[])].filter(m=>f(m)&&!GuestWatch.yours(m.src)&&!this.out(t,m.key)&&d(m)<=X.px).sort((a,b)=>d(a)-d(b))}
  // (those on the ground with a way to it)
  static near(t,c){return this.heard(t,c,m=>m.afoot&&!m.hid&&!m.inside).filter(m=>Router.reach(m,c)).slice(0,GUARD_TALK.hear.most)}
  /* (those up high, on his lord's house or the walls, in a roofed tower too: p, his post up there (guardtalk.js perch); stay: he has a bow and the fight is
     within its reach, and he shoots from where he is; else he comes down, by a way that gets him there) */
  static above(t,c){if(!HIGH_POST.on)return [];const X=GUARD_TALK.hear;return this.heard(t,c,m=>m.z>0).map(m=>({m,p:GuardTalk.perch(t,m),stay:!m.inside&&Math.hypot(m.x-c.x,m.y-c.y)<=(ST[m.type]?.range||0)*HIGH_POST.range/WORLD_BATTLE.scale}))
    .filter(q=>q.stay||q.p.foot&&Router.reach(q.p.foot,c)).slice(0,X.up)}
  /* (those indoors, asleep in the barracks (drillguard.js) or of the garrison on no watch now: out of the barracks' door, or the lord's house's, the first within hearing.
     One slain is off the garrison and his place (in0, in1 ...) empty for days, as any post's: they do not come without end) */
  static indoors(t,c){const X=GUARD_TALK.hear,foot=[HoldSpots.barracks(t),WatchPosts.lord(t)].map(l=>l&&l.st==='built'&&LotDoors.at(t,l)).find(o=>o&&Math.hypot(o.x-c.x,o.y-c.y)<=X.px&&Router.reach(o,c));if(!HIGH_POST.on||!foot||(t.gar|0)<=0)return [];
    const S=[...TownWatch.men(t),...(WallWatch.of.get(t)?.men||[])],L=S.filter(m=>m instanceof DrillMan&&m.hid),K=garList(t).filter(k=>!ST[k]?.mounted),n=(t.gar|0)-S.filter(m=>!m.src&&!m.post0?.est&&!TownWatch.household(m)).length;
    for(let i=0;i<Math.min(n,X.inside)&&K.length;i++)if(!GuardTalk.vacant(t,'in'+i))L.push(Object.assign(new TownMan('in'+i,K[(K.length-1-i+K.length)%K.length],((t.seed|0)*92821+i*104729+11)>>>0),{kind:'in',x:foot.x,y:foot.y}));
    return L.slice(0,X.inside).map(m=>({m,p:{x:foot.x,y:foot.y,up:0,type:m.type,key:m.key,room:1,foot:{x:foot.x,y:foot.y},way:null}}))}
  /* (whether t's man at post key is in the fight now, or in one not settled yet: off his watch's list, a unit in his place; how many) */
  static fight(t){const e=G.enc;return e?.kind==='guards'&&e.ref.town===t.name&&!e.ref.settled&&(B||G.mode!=='world')?e.ref:null}
  static out(t,key){return !!this.fight(t)?.men.some(m=>m.key===key)}
  static count(t){return this.fight(t)?.men.length||0}
  // (watches run on: with no fight, or one on the map in the open)
  static on(){return !B||WorldCombat.live()||!!B.world?.bout}
  constructor(b,a,t,L){Object.assign(this,{b,a,t,L,n:0,told:false})}
  get waiting(){return this.L.length}
  // (the one of those called who man m is: he stands and looks to it till he sets off)
  static hears(m){return !!B?.watchCall?.L.some(q=>q.m===m)}
  // (each moment: who sets off now; with none of theirs left fighting, the next at once)
  step(){if(!this.L.length)return;const b=this.b,none=!b.units.some(u=>u.team===1&&fighting(u));let next=none;
    const go=this.L.filter(q=>{const r=b.t>=q.at||next;next=false;return r});if(!go.length)return;
    this.L=this.L.filter(q=>!go.includes(q));for(const q of go)this.join(q);
    if(!this.told){this.told=true;fieldLog('The watch of '+this.t.name+' comes running.','bad','war')}
    b.cmdT=0;b.moraleNext=0;b.sight=null;b.captains={};setOrderUI()}
  /* (man m into the fight, from his own feet: a group of his own, his army the guards'; one up high at his place there, or on his way down
     from it (stay), one indoors on his way out: battle/highpost.js) */
  join({m,p:q0,stay}){const b=this.b,a=this.a,e=G.enc,first=b.units.find(u=>u.team===1&&u.post),id='e0_call'+(++this.n),p=a.field(q0?.foot&&!stay?q0.foot:q0||m),r=6*a.scale;
    const rec=GuardTalk.record(m,this.t),post=q0?Object.assign(q0,{rec}):{x:m.x,y:m.y,type:m.type,key:m.key,rec};e.ref.postsAt.push(post);e.ref.men.push(rec);GuardRun.out=GuardRun.out.filter(q=>q!==m);
    for(const o of stay&&q0.foot?[p,a.field(q0.foot)]:[p])a.ground?.cover([o.x-r,o.y-r,o.x+r,o.y+r]);const builder=new BattleSetup({...b.opts});builder.env=b.env;builder.id=Math.max(-1,...b.units.map(u=>u.id))+1;
    const u=WorldBattleSetup.prototype.spawn.call(builder,troopOf(m.type),1,0,0),q=stay?p:a.postPoint(p),g=b.groups[id]=new BattleControl(id,1,{player:false,foe:true,role:grpOf(ST[m.type]),name:ST[m.type].n,type:m.type,form:'line',ax:q.x,ay:q.y});
    Object.assign(u,{grp:id,x:q.x,y:q.y,post,sourceArmy:first?.sourceArmy,sourceGroupId:first?.sourceGroupId,dir:m.dir,face:Math.cos(m.dir)>=0?1:-1,v:m.id%6,worldTint:first?.worldTint,worldSide:first?.worldSide,sta:FATIGUE.max,vig:1});
    u.sx=u.sy=0;u.mor=u.mor0=unitMoraleOf(u.s);Wounds.into(u,Wounds.post(this.t,m.key));b.units.push(u);if(q0){const H=HighPost.man(b,a,u);if(!stay)H.come(u);H.keep()}
    if(!steady(u)&&!g.resolve)g.resolve=new BattleResolve(id,1,[u]);b.sides?.teamRecord(1)?.groups.push(id);b.sides?.memo?.clear();heralded([u]);warmBattle([u])}
}
