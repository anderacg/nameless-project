'use strict';
/* ---------- through the gate (the owner, 2026-11-14: "when lord enter the castle or building I can see that the entire army just
   disappeared right before my eye. How can we improve this?"; "I also see the small village can store up mounts and entire army
   with in just a small house?") ----------
   An army you see marched man by man (march.js) going into a holding files in: its men, the nearest first, a man every
   gap s, walk at their gait (data/world.js ON_FOOT: a marcher's own) each to his own place there by his kind (world/billets.js: the
   barracks, the stable, the hall), by a way of his own round its buildings, found as he sets off, each fading at his door (at most
   most of them; REST.on false: all to one point before its hall). Inside, its mounts
   and a few of your men stay in sight (world/quarters.js). Coming out, its march is laid afresh with every man at the gate, as it is
   for all the world has to do with it; what you see is each man come out where he rested, the riders mounted, and walk to his place in
   that march, he unseen there till then (march.js u.out; REST.out). So every army: a lord's, a companion's, the watch's patrols, caravans, and yours
   when you stay inside and leave. Drawn only: the army's own march is idle while it
   is in (march formations), nothing of the world's moves.
   A holding quarters at most its kind's quarter men (data/holdings.js HOLDING_TYPES; roomFor: why not, ''); an army with more
   (yours, a companion's, a lord's) fills its beds and camps the rest by its gate (stay.js StaySplit): a lord at rest there is out by his
   tents beside it, by their feet among everyone (camp: on) ---------- */
const GATE_FILE={on:true,gap:.07,gait:'walk',fade:8,most:80,out:true,camp:true,spread:3};
// (why t has no room for n men: its quarter; '' if it has)
const roomFor=(t,n)=>{const q=t&&t.T&&t.T.quarter;return q&&n>q?'A '+(t.label||t.T.n)+' has no room for '+n+' men (it quarters '+q+')':''};
class GateFile{
  static list=[];
  // (o goes into t: its marchers, copied, file in, each on his legs (Billets legs), all quicker where the way is long: REST.most)
  // (camped: the ids of those who go to their camp by the gate instead: stay.js StaySplit)
  static start(o,t,camped){const X=GATE_FILE,R=REST;if(!X.on||!WORLD_BATTLE.on||!t)return;const a=typeof marchLive==='function'&&marchLive(o);if(!a)return;
    const g=gateGoal(t),d=u=>Math.hypot(u.x-g.x,u.y-g.y),men=a.units.filter(u=>!u.dead&&!camped?.has(u.id)).sort((p,q)=>d(p)-d(q)).slice(0,X.most).map((u,i)=>({...u,out:false,afoot:false,walking:false,tg:null,plan:null,goal:null,wait:i*X.gap}));
    if(!men.length)return;const b=R.on?new Billets(o,t,men):null,f={o,g,men,t:0,rest:0,nav:b&&b.nav,quick:1};for(const u of men)u.legs=b?b.legs(u):[{...g,end:'door'}];
    if(b)f.quick=clamp(Math.max(...men.map(u=>{let l=0,p=u;for(const q of u.legs){l+=Math.hypot(q.x-p.x,q.y-p.y);p=q}return l}))/footPace(X.gait)/R.most,1,R.quick);
    this.drop(o);Quarters.drop(o);f.at=t;f.b=b;this.list.push(f)}
  // (one drawn by itself, not marched (a road's encounter: a quest's or an event's people, story/encounter.js), going into t: itself
  //  walked the last of its way to the gate, fading, as an army's men are (the owner, 2026-11-15: "make sure the refugee and all
  //  characters from quest, events etc enter the building like army do"); x, y its own, moved as it walks)
  static walkIn(o,t){const X=GATE_FILE;if(!X.on||!t||typeof o?.draw!=='function')return;const g=gateGoal(t);this.list.push({o,g,fig:true,men:[{x:o.x,y:o.y,wait:0,legs:[{...g,end:'door'}]}],t:0,rest:0,nav:null,quick:1})}
  // (o out of t: its march laid afresh, every man at the gate, a step apart, to walk out to his place)
  // (camp: {x, y, ids}: those of its men who come from a camp by the gate, not out of t)
  static out(o,t,camp){const X=GATE_FILE;if(!X.on||!X.out||!WORLD_BATTLE.on||!t||typeof MarchArmy==='undefined'||Math.hypot(o.x-P.x,o.y-P.y)>vis()+MARCH_MOVE.active)return;
    const was=this.list.find(f=>f.o===o&&!f.a),q=Quarters.drop(o);this.drop(o);MARCH_ARMIES.delete(o);const a=MarchArmy.of(o),g=gateGoal(t);a.units.forEach((u,i)=>{u.x=g.x+((i%3)-1)*X.spread;u.y=g.y+Math.floor(i/3)%3;u.plan=null;u.walking=false;u.gateAt=i?a.time+i*X.gap:0});if(REST.on)this.comeOut(o,t,a,was,q,camp)}
  // (army a's men, seen come out of t: from where each was on his way in (file was), from his mount or his post inside (q: Quarters), else
  // from his bed's door or his mount's place as the billets have it, one after another at each; your hero is out at once, by the hall)
  static comeOut(o,t,a,was,q,camp){const X=REST.out,men=a.units.filter(u=>!u.dead&&!(o===P&&u.type==='hero')).slice(0,GATE_FILE.most);if(!men.length)return;const b=new Billets(o,t,men,gateGoal(t)),turn=new Map(),stood=[...(was?.men||[]),...(q?.mounts||[])],about=[...(was?.men||[]),...(q?.men||[])];
    const f={o,at:t,a,g:gateGoal(t),t:0,nav:b.nav,quick:1,men:men.map(u=>{const m=stood.find(p=>(p.mount||p.tied)&&p.id===u.id),w=!m&&about.find(p=>!p.mount&&p.id===u.id&&p.type===u.type&&p.seen!==0),c=!m&&!w&&camp?.ids.has(u.id)&&b.nav.contains(camp)?{x:camp.x+(u.id%5-2)*6,y:camp.y+(u.id%3)*5,nx:0,ny:1}:null,d=m||w||c||b.from(u),k=w?null:Math.round(d.x)+','+Math.round(d.y),n=k?turn.get(k)||0:0;if(k)turn.set(k,n+1);u.out=true;const s=m||w||c?null:Door3D.way(d.x,d.y),i=s?s.inn:d;
      return{...u,ref:u,out:false,gateAt:0,x:i.x,y:i.y,dir:d.dir??Math.atan2(d.ny||1,d.nx||0),wait:n*X.gap+(s?DOORS3D.opens:0),door:m||w?null:{x:i.x,y:i.y},into:s,sill:s&&[s.front,{x:d.x,y:d.y}],stand:m?.mount?m:null,gate:d.gate,walking:false,way:null,fade:0}})};
    f.quick=clamp(Math.max(...f.men.map(u=>Math.hypot(u.x-u.ref.x,u.y-u.ref.y)*1.3))/footPace(GATE_FILE.gait)/X.most,1,X.quick);this.list.push(f)}
  /* (men of o's who leave its march for its camp by a gate (yours, as you walk into a ring with a few: world/retinue.js pitch): each
     walks to his place there (ends), round what stands in the way (nav), fading at it; one no way leads from is gone where he stands) */
  static toCamp(o,men,ends,nav){const X=GATE_FILE,R=REST;if(!X.on||!men.length)return;const g=nav.grid,reach=nav.reachable(ends[0]);
    const L=men.map((u,i)=>{const e=reach[routeNear(g,routeIx(g,u.x-nav.x,u.y-nav.y))]?ends[i]:u;return{...u,out:false,afoot:false,walking:false,tg:null,plan:null,goal:null,wait:i*RETINUE.camp.gap,legs:[{x:e.x,y:e.y,nx:0,ny:0,end:'door'}]}});
    this.list.push({o,g:ends[0],men:L,t:0,rest:0,nav,quick:clamp(Math.max(...L.map(u=>Math.hypot(u.legs[0].x-u.x,u.legs[0].y-u.y)*1.3))/footPace(X.gait)/R.most,1,R.quick)})}
  /* (men of o's back from that camp into its march a (retinue.js strike): each seen come from his place there (starts) to his
     marcher's, he unseen till then, as one out of a holding is (outStep); one whose marcher has gone past the ground read (far)
     fades over into him. fade: all of them so at once, standing: at the camp they go, in their places they come up) */
  static fromCamp(o,a,men,starts,nav,fade){const X=REST.out;if(!GATE_FILE.on||!men.length)return;
    const f={o,a,g:starts[0],t:fade?X.last:0,nav,quick:1,far:true,still:!!fade,men:men.map((u,i)=>{const d=starts[i];u.out=true;
      return{...u,ref:u,out:false,gateAt:0,x:d.x,y:d.y,dir:Math.atan2(u.y-d.y,u.x-d.x),wait:fade?0:i*RETINUE.camp.gap,door:fade?null:{x:d.x,y:d.y},stand:null,gate:null,walking:false,way:null,fade:0}})};
    f.quick=clamp(Math.max(...f.men.map(u=>Math.hypot(u.x-u.ref.x,u.y-u.ref.y)*1.3))/footPace(GATE_FILE.gait)/X.most,1,X.quick);this.list.push(f)}
  // (o's files let go, in or out: its marchers seen where they are)
  static drop(o){this.list=this.list.filter(f=>{if(f.o!==o)return true;if(f.a)for(const u of f.men)u.ref.out=false;return false})}
  /* (file f coming out, d s on: each man, out by the yard's gate if he was in it, to his marcher's place, wherever that has got to, his
     way looked for again as it moves off (REST.out.again, ways of them a step at most), straight on where no way goes all the way; there, his marcher is seen for him; after last s, both fade over. Let go at once if
     its march is no longer the one it left with, or it fights) */
  static outStep(f,d){const X=REST.out,o=f.o;if(marchLive(o)!==f.a||fightHolds(o)||o.fight){for(const u of f.men)u.ref.out=false;f.men=[];return}
    let ways=X.ways;const s0=footStep(GATE_FILE.gait,d)*f.quick;
    for(const u of f.men){const g=u.ref;if(u.sill&&f.t>u.wait-DOORS3D.opens)Door3D.coming(u,u.into);if(f.t<u.wait&&!g.dead)continue;u.stand=null;let s=s0;
      if(f.t>X.last||f.far&&!f.nav.contains(g))u.fade+=d/X.fade;if(g.dead||u.fade>=1||Math.hypot(g.x-u.x,g.y-u.y)<=s0+1){g.out=false;u.gone=true;continue}if(f.still)continue;
      if(u.sill){this.walk(u,u.sill,s);if(u.sill.length)continue;u.sill=null}
      if(!u.way||!u.way.length||f.t-u.asked>X.again[0]&&Math.hypot(g.x-u.to.x,g.y-u.to.y)>X.again[1]){if(ways>0){ways--;const on=u.way&&!u.way.length&&u.to.x===g.x&&u.to.y===g.y,e=u.gate;u.to={x:g.x,y:g.y};u.asked=f.t;u.gate=null;u.way=on?[{...u.to}]:e?[e,...this.way(f,{...u,...e},u.to)]:this.way(f,u,u.to)}else if(!u.way)continue}
      this.walk(u,u.way,s)}}
  /* (u's way to the place q he is bound for, points after him: round the buildings (MarchGround path), and on in at a door that looks
     some way (past its sill where the view has it hung: gfx/doors3d.js); straight with no ground read or none to be had) */
  static way(f,u,q){const w=f.nav&&!q.straight?f.nav.path(u,q):[];if(!w.length)w.push({x:q.x,y:q.y});u.into=f.nav&&q.end==='door'?Door3D.way(q.x,q.y):null;
    if(u.into)w.push({...u.into.front},{...u.into.inn});else if(f.nav&&q.end==='door')w.push({x:q.x-q.nx*REST.in,y:q.y-q.ny*REST.in});return w}
  // (at the end of a leg: in at the door and gone; out of the saddle, his mount left there or led in; a mount tied)
  static arrive(f,u,q){u.walking=false;if(q.end==='door'){u.gone=true;return}if(q.end==='pass'){u.legs.shift();u.way=null;return}
    if(q.nx!=null)u.dir=Math.atan2(-q.ny,-q.nx);if(q.end==='tied'){u.tied=true;u.place=q.place;u.gate=q.gate;return}
    if(u.down==null){u.down=REST.down;return}
    f.men.push({mount:marchLook(u,f.o),id:u.id,x:u.x,y:u.y,dir:u.dir,walk:u.walk,wait:0,legs:q.home||[{...q,end:'tied'}]});u.afoot=true;u.legs.shift();u.way=null}
  // (what is left standing at place q of o's man u: his mount, or a beast of the army's own)
  static left(o,u,q){const b=ST[u.type]?.beast,m={id:u.id,x:q.x,y:q.y,dir:Math.atan2(-q.ny,-q.nx),place:q.place,gate:q.gate,tied:true,walking:false};return b?{...u,...m,gateAt:0,out:false}:{...m,mount:marchLook(u,o)}}
  // (those still about after REST.last s: in at the nearest door, a rider down where he is)
  static late(f){const D=f.men.flatMap(u=>u.legs).filter(q=>q.end==='door');for(const u of f.men){const e=u.legs[u.legs.length-1];if(u.mount||e.end==='tied')continue;
      const n=D.reduce((a,q)=>Math.hypot(q.x-u.x,q.y-u.y)<Math.hypot(a.x-u.x,a.y-u.y)?q:a,e),dn=u.legs[0].end==='down';if(n===e&&!dn)continue;u.legs=dn?[{...u.legs[0],x:u.x,y:u.y},n]:[n];u.way=null}}
  // (u goes s px on along the points w)
  static walk(u,w,s){while(w.length&&s>0){const dx=w[0].x-u.x,dy=w[0].y-u.y,l=Math.hypot(dx,dy),k=Math.min(l,s);if(l<.5){w.shift();continue}
      u.walking=true;u.x+=dx/l*k;u.y+=dy/l*k;u.walk=(u.walk||0)+k;u.dir=Math.atan2(dy,dx);s-=k}}
  static step(d){const X=GATE_FILE,R=REST;let ways=R.ways;
    for(const f of this.list){f.t+=d;if(f.a){this.outStep(f,d);f.men=f.men.filter(u=>!u.gone);continue}if(f.nav&&!f.late&&f.t>R.last){f.late=true;this.late(f)}
      const s0=footStep(X.gait,d)*f.quick;
      for(const u of f.men){if(f.t<u.wait||u.tied)continue;if(u.down>0){u.down-=d;if(u.down<=0){u.down=0;this.arrive(f,u,u.legs[0])}continue}
        // (REST.ways of them at most looked for in a frame, the rest in the next)
        const q=u.legs[0];if(!u.way){if(f.nav&&ways--<=0)continue;u.way=this.way(f,u,q)}const w=u.way;
        const x=u.x;if(u.into)Door3D.coming(u,u.into);this.walk(u,w,s0);if(f.fig){f.o.x=u.x;f.o.y=u.y;if(Math.abs(u.x-x)>.01)f.o.dir=u.x>x?1:-1}
        if(!w.length)this.arrive(f,u,q)}
      f.men=f.men.filter(u=>!u.gone);if(f.men.every(u=>u.tied)){if(f.b){f.men=Quarters.keep(f);f.b=null}f.rest+=d}}
    this.list=this.list.filter(f=>f.men.length&&!(f.rest>=R.stay))}
  // (one of them among everyone, by his feet, a of him seen; a mount left standing is no mark to be shown through a roof)
  static figure(u,o,cam,a){return{x:u.x,y:u.y,own:!u.tied&&(o===P||o.faction==='player'),f:()=>{ctx.save();ctx.globalAlpha*=a;if(u.mount)drawMountAt(u,cam);else drawMarcher(u,o,cam);ctx.restore()}}}
  // (how much of u is seen: fading at his door, a mount tied fading as the last of its time runs out)
  static seen(f,u){const F=f.nav?REST.fade:GATE_FILE.fade,q=u.legs[0];if(u.tied)return Math.min(1,REST.stay-f.rest);if(q.end!=='door')return 1;if(u.into)return Math.min(1,Math.hypot(u.into.inn.x-u.x,u.into.inn.y-u.y)/DOORS3D.fade);
    const k=f.nav?REST.in:0;return Math.min(1,Math.hypot(q.x-(q.nx||0)*k-u.x,q.y-(q.ny||0)*k-u.y)/F)}
  // (each man filing in, and each mount left, by his feet among everyone)
  static draw(ents,cam){DoorStep.draw(ents,cam);Quarters.draw(ents,cam);for(const f of this.list){
    if(f.a){for(const u of f.men){if(u.stand){ents.push(this.figure(u.stand,f.o,cam,1));continue}if(f.t<u.wait)continue;const a=(1-Math.min(1,u.fade))*(u.door?Math.min(1,Math.hypot(u.x-u.door.x,u.y-u.door.y)/(u.into?DOORS3D.fade:REST.fade)):1);ents.push(this.figure(u,f.o,cam,a));if(u.fade>0)ents.push(this.figure({...u.ref,out:false,gateAt:0},f.o,cam,Math.min(1,u.fade)))}continue}
    if(f.fig){const u=f.men[0];if(!u)continue;const a=this.seen(f,u),L=[];f.o.draw(L,cam,vis());for(const e of L){const g=e.f;ents.push({...e,f:()=>{ctx.save();ctx.globalAlpha*=a;try{g()}finally{ctx.restore()}}})}continue}
    for(const u of f.men)ents.push(this.figure(u,f.o,cam,this.seen(f,u)))}}
  // (a lord at rest outside a holding with no room for his men, or a companion's party told to stay there: its camp beside its
  // gate, in your sight; and yours at a gate while you are inside its ring with a few: world/retinue.js draw)
  // (the men of o's camp by a gate who are about its fire, and its beasts on their line, so not in its ranks: o's camp as last
  //  drawn, its fire lit; null: none)
  static campOut=new Map();
  // (bedded: those of his with a bed inside, not here at all: stay.js StaySplit)
  static bedded(o){return StaySplit.of.get(o)?.bed||null}
  static campMen(o){const k=REST.on&&!fightHolds(o)&&this.campOut.get(o);return k?new Set([...CampSite.men.get(k)?.list||[],...Picket.beasts(k),...CampGuard.on(k)].map(u=>u.id)):null}
  // (the men seen about that camp: a tap on one is a tap on o, parties.js pick)
  static about(o){const k=this.campOut.get(o);return k?[...CampSite.men.get(k)?.list||[],...CampGuard.on(k)]:[]}
  static camps(ents,cam,V){Retinue.draw(ents,cam);this.campOut.clear();if(!GATE_FILE.camp){CampSite.purge();return}const S=yourSight(V);
    for(const [l,{t,n,key,ids}] of StaySplit.of){if(!S.sees(l.x,l.y))continue;const s=CampSite.spotNear(t,n,key);if(!s)continue;
      const c={key,x:s.x,y:s.y,n,banner:l.banner?()=>l.banner():null,faction:l.mapKind==='cparty'?'player':l.fac,seed:n,o:l,folk:REST.on,only:ids};CampSite.draw(ents,cam,c);if(CampSite.burning(c,CampSite.layoutOf(c)))this.campOut.set(l,key)}
    ArmySiege.camps(ents,cam,S);CampSite.purge()}
}
onWorld(()=>{GateFile.list=[]});
// its work in the world's frame (core/systems.js): after the armies' marches
Systems.add({name:'gate file',order:{frame:146},frame:d=>{StaySplit.parties();GateFile.step(d);Quarters.step(d)}});
