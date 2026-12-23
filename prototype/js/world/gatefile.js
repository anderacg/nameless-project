'use strict';
/* ---------- through the gate (the owner, 2026-11-14: "when lord enter the castle or building I can see that the entire army just
   disappeared right before my eye. How can we improve this?"; "I also see the small village can store up mounts and entire army
   with in just a small house?") ----------
   An army you see marched man by man (march.js) going into a holding files in: its men, the nearest first, a man every
   gap s, walk at their gait (data/world.js ON_FOOT: a marcher's own) each to his own place there by his kind (world/billets.js: the
   barracks, the stable, the hall), by a way of his own round its buildings, found as he sets off, each fading at his door (at most
   most of them; REST.on false: all to one point before its hall). Coming out, its march is
   laid afresh with every man at the gate, and they step out one after another, a man every gap s (each unseen till his turn:
   march.js u.gateAt), to their places in it. So every army: a lord's, a companion's, the watch's patrols, caravans, and yours
   when you stay inside and leave. Drawn only: the army's own march is idle while it
   is in (march formations), nothing of the world's moves.
   A holding quarters at most its kind's quarter men (data/holdings.js HOLDING_TYPES; roomFor: why not, ''); an army with more
   (yours, a companion's, a lord's) stays outside, camped by its gate: a lord at rest there has his tents pitched beside it, by
   their feet among everyone (camp: on) ---------- */
const GATE_FILE={on:true,gap:.07,gait:'walk',fade:8,most:80,out:true,camp:true,spread:3};
// (why t has no room for n men: its quarter; '' if it has)
const roomFor=(t,n)=>{const q=t&&t.T&&t.T.quarter;return q&&n>q?'A '+(t.label||t.T.n)+' has no room for '+n+' men (it quarters '+q+')':''};
class GateFile{
  static list=[];
  // (o goes into t: its marchers, copied, file in, each on his legs (Billets legs), all quicker where the way is long: REST.most)
  static start(o,t){const X=GATE_FILE,R=REST;if(!X.on||!WORLD_BATTLE.on||!t)return;const a=typeof marchLive==='function'&&marchLive(o);if(!a)return;
    const g=gateGoal(t),d=u=>Math.hypot(u.x-g.x,u.y-g.y),men=a.units.filter(u=>!u.dead).sort((p,q)=>d(p)-d(q)).slice(0,X.most).map((u,i)=>({...u,walking:false,tg:null,plan:null,goal:null,wait:i*X.gap}));
    if(!men.length)return;const b=R.on?new Billets(o,t,men):null,f={o,g,men,t:0,rest:0,nav:b&&b.nav,quick:1};for(const u of men)u.legs=b?b.legs(u):[{...g,end:'door'}];
    if(b)f.quick=clamp(Math.max(...men.map(u=>{let l=0,p=u;for(const q of u.legs){l+=Math.hypot(q.x-p.x,q.y-p.y);p=q}return l}))/footPace(X.gait)/R.most,1,R.quick);
    this.list=this.list.filter(q=>q.o!==o);this.list.push(f)}
  // (one drawn by itself, not marched (a road's encounter: a quest's or an event's people, story/encounter.js), going into t: itself
  //  walked the last of its way to the gate, fading, as an army's men are (the owner, 2026-11-15: "make sure the refugee and all
  //  characters from quest, events etc enter the building like army do"); x, y its own, moved as it walks)
  static walkIn(o,t){const X=GATE_FILE;if(!X.on||!t||typeof o?.draw!=='function')return;const g=gateGoal(t);this.list.push({o,g,fig:true,men:[{x:o.x,y:o.y,wait:0,legs:[{...g,end:'door'}]}],t:0,rest:0,nav:null,quick:1})}
  // (o out of t: its march laid afresh, every man at the gate, a step apart, to walk out to his place)
  static out(o,t){const X=GATE_FILE;if(!X.on||!X.out||!WORLD_BATTLE.on||!t||typeof MarchArmy==='undefined'||Math.hypot(o.x-P.x,o.y-P.y)>vis()+MARCH_MOVE.active)return;
    this.list=this.list.filter(f=>f.o!==o);MARCH_ARMIES.delete(o);const a=MarchArmy.of(o),g=gateGoal(t);a.units.forEach((u,i)=>{u.x=g.x+((i%3)-1)*X.spread;u.y=g.y+Math.floor(i/3)%3;u.plan=null;u.walking=false;u.gateAt=i?a.time+i*X.gap:0})}
  /* (u's way to the place q he is bound for, points after him: round the buildings (MarchGround path), and on in at a door that looks
     some way; straight with no ground read or none to be had) */
  static way(f,u,q){const w=f.nav?f.nav.path(u,q):[];if(!w.length)w.push({x:q.x,y:q.y});if(f.nav&&q.end==='door')w.push({x:q.x-q.nx*REST.in,y:q.y-q.ny*REST.in});return w}
  // (at the end of a leg: in at the door and gone; out of the saddle, his mount left there or led in; a mount tied)
  static arrive(f,u,q){u.walking=false;if(q.end==='door'){u.gone=true;return}
    if(q.nx!=null)u.dir=Math.atan2(-q.ny,-q.nx);if(q.end==='tied'){u.tied=true;return}
    if(u.down==null){u.down=REST.down;return}
    f.men.push({mount:marchLook(u,f.o),id:u.id,x:u.x,y:u.y,dir:u.dir,walk:u.walk,wait:0,legs:q.home?[q.home]:[{...q,end:'tied'}]});u.afoot=true;u.legs.shift();u.way=null}
  // (those still about after REST.last s: in at the nearest door, a rider down where he is)
  static late(f){const D=f.men.flatMap(u=>u.legs).filter(q=>q.end==='door');for(const u of f.men){const e=u.legs[u.legs.length-1];if(u.mount||e.end==='tied')continue;
      const n=D.reduce((a,q)=>Math.hypot(q.x-u.x,q.y-u.y)<Math.hypot(a.x-u.x,a.y-u.y)?q:a,e),dn=u.legs[0].end==='down';if(n===e&&!dn)continue;u.legs=dn?[{...u.legs[0],x:u.x,y:u.y},n]:[n];u.way=null}}
  static step(d){const X=GATE_FILE,R=REST;
    for(const f of this.list){f.t+=d;if(f.nav&&!f.late&&f.t>R.last){f.late=true;this.late(f)}
      const s0=footStep(X.gait,d)*f.quick;
      for(const u of f.men){if(f.t<u.wait||u.tied)continue;if(u.down>0){u.down-=d;if(u.down<=0){u.down=0;this.arrive(f,u,u.legs[0])}continue}
        const q=u.legs[0],w=u.way||(u.way=this.way(f,u,q));let s=s0;
        while(w.length&&s>0){const dx=w[0].x-u.x,dy=w[0].y-u.y,l=Math.hypot(dx,dy),k=Math.min(l,s);if(l<.5){w.shift();continue}
          u.walking=true;u.x+=dx/l*k;u.y+=dy/l*k;u.walk=(u.walk||0)+k;u.dir=Math.atan2(dy,dx);s-=k;if(f.fig){f.o.x=u.x;f.o.y=u.y;if(Math.abs(dx)>.01)f.o.dir=dx>0?1:-1}}
        if(!w.length)this.arrive(f,u,q)}
      f.men=f.men.filter(u=>!u.gone);if(f.men.every(u=>u.tied))f.rest+=d}
    this.list=this.list.filter(f=>f.men.length&&f.rest<R.stay)}
  // (how much of u is seen: fading at his door, a mount tied fading as the last of its time runs out)
  static seen(f,u){const F=f.nav?REST.fade:GATE_FILE.fade,q=u.legs[0];if(u.tied)return Math.min(1,REST.stay-f.rest);if(q.end!=='door')return 1;
    const k=f.nav?REST.in:0;return Math.min(1,Math.hypot(q.x-(q.nx||0)*k-u.x,q.y-(q.ny||0)*k-u.y)/F)}
  // (each man filing in, and each mount left, by his feet among everyone)
  static draw(ents,cam){for(const f of this.list){const own=f.o===P||f.o.faction==='player';
    if(f.fig){const u=f.men[0];if(!u)continue;const a=this.seen(f,u),L=[];f.o.draw(L,cam,vis());for(const e of L){const g=e.f;ents.push({...e,f:()=>{ctx.save();ctx.globalAlpha*=a;try{g()}finally{ctx.restore()}}})}continue}
    for(const u of f.men){const a=this.seen(f,u);ents.push({x:u.x,y:u.y,own,f:()=>{ctx.save();ctx.globalAlpha*=a;if(u.mount)drawMountAt(u,cam);else drawMarcher(u,f.o,cam);ctx.restore()}})}}}
  // (a lord at rest outside a holding with no room for his men, or a companion's party told to stay there: its camp beside its
  // gate, in your sight)
  static camps(ents,cam,V){if(!GATE_FILE.camp){CampSite.purge();return}const S=yourSight(V);
    for(const l of [...W.lords.filter(l=>l.state==='rest'),...cparties().filter(p=>p.order==='stay'&&p.campOut)]){if(l.dead||l.inside||l.fight)continue;const t=townBy(l.mapKind==='cparty'?l.campOut:l.tgt),g=t&&gateGoal(t);if(!g||Math.hypot(l.x-g.x,l.y-g.y)>16||!roomFor(t,l.troops.length)||!S.sees(l.x,l.y))continue;
      const key=(l.mapKind==='cparty'?'c:'+l.cid:'l:'+l.id),n=l.troops.length,s=CampSite.spotNear(t,n,key);if(!s)continue;
      CampSite.draw(ents,cam,{key,x:s.x,y:s.y,n,banner:l.banner?()=>l.banner():null,faction:l.mapKind==='cparty'?'player':l.fac,seed:n})}
    CampSite.purge()}
}
onWorld(()=>{GateFile.list=[]});
// its work in the world's frame (core/systems.js): after the armies' marches
Systems.add({name:'gate file',order:{frame:146},frame:d=>GateFile.step(d)});
