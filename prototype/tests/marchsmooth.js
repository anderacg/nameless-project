'use strict';
// A march forms up and walks smoothly (world/march.js MarchArmy#step, MarchGround#snap; the owner, 2026-10-31: "when units try to
// form in the marching formation they move weird ... the unit seems not walking but shaking a bit"): from a heap every man
// reaches his place, none left hemmed in by his own side (MARCH_MOVE.squeeze); marching, a man's place keeps its own spot (no hop
// from grid cell to cell), so he seldom steps back; and his walk shows as one walk, not a flicker of walking and standing
// (MARCH_MOVE.stride); and every man marches at the army's own step, its roads and woods with it (the owner: "all units should share
// the same speed (army speed)").
Kit.suite(({ok,info})=>{
 const t=T,P=t.P;Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});
 let at=null;const okT=q=>q===t.T_OPEN||q===t.T_ROAD;
 for(let ty=10;ty<t.MH-10&&!at;ty+=3)for(let tx=12;tx<t.MW-12&&!at;tx+=3){let open=true;for(let j=-4;j<=4&&open;j++)for(let i=-8;i<=8&&open;i++)if(!okT(t.tAt(tx+i,ty+j)))open=false;
  if(open&&t.TOWNS.every(z=>Math.hypot(z.x-(tx+.5)*16,z.y-(ty+.5)*16)>200))at=[(tx-4.5)*16,(ty+.5)*16]}
 ok(!!at,'(open ground for the march)');if(!at)return;Kit.goTo(at[0],at[1]);P.troops={hum_foot:24,hum_spear:12,hum_knight:8};
 const A=t.MarchArmy.of(P);A.sync();const N=A.units.length;
 // (each step: how often a man steps back against his last step, how often his walk flickers on and off, a second each)
 const run=(sec,dx,dy)=>{const last=new Map();let rev=0,tog=0;
  for(let i=0;i<sec/.05;i++){P.x+=dx*.05;P.y+=dy*.05;const pr=new Map(A.units.map(u=>[u,[u.x,u.y,u.walking]]));A.step(.05);
   for(const u of A.units){if(u.pivot)continue;const p=pr.get(u),sx=u.x-p[0],sy=u.y-p[1],m=Math.hypot(sx,sy);if(u.walking!==p[2])tog++;if(m>.02){const l=last.get(u);if(l&&sx*l[0]+sy*l[1]<-.3*m*Math.hypot(...l))rev++;last.set(u,[sx,sy])}}}
  return{rev:rev/N/sec,tog:tog/N/sec}};
 const off=()=>Math.max(...A.units.filter(u=>u.goal&&!u.pivot).map(u=>Math.hypot(u.goal.x-u.x,u.goal.y-u.y)));
 A.units.forEach((u,i)=>{if(!u.pivot){u.x=P.x+((i*37)%21-10)*1.5;u.y=P.y+((i*53)%17-8)*1.5}});run(10,0,0);
 ok(off()<1.5,'from a heap of '+N+' men, every one reaches his place (the farthest '+off().toFixed(2)+' px off it)');
 const m=run(6,18,0);info('marching: '+m.rev.toFixed(2)+' steps back, '+m.tog.toFixed(2)+' flickers a man a second');
 ok(m.rev<.1,'marching east, a man seldom steps back ('+m.rev.toFixed(2)+' a second; once .9, then .16 with the leader\'s body still hopping his neighbours\' places)');
 ok(m.tog<.5,'and walks as one walk, not walking and standing by turns ('+m.tog.toFixed(2)+' a second; once 2.1)');
 // (a turn: how often a man's step swings more than .6 rad from his last, how often he stops, in a quarter turn and an about turn)
 const turn=(sec,dx,dy)=>{const last=new Map();let sharp=0,n=0,stop=0,all=0;for(let i=0;i<sec/.05;i++){P.x+=dx*.05;P.y+=dy*.05;const pr=new Map(A.units.map(u=>[u,[u.x,u.y]]));A.step(.05);
   for(const u of A.units){if(u.pivot)continue;const p=pr.get(u),sx=u.x-p[0],sy=u.y-p[1];all++;if(Math.hypot(sx,sy)<.02){stop++;continue}const l=last.get(u);
    if(l){const a=Math.atan2(sy,sx)-Math.atan2(l[1],l[0]);n++;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>.6)sharp++}last.set(u,[sx,sy])}}return{sharp:sharp/n,stop:stop/all}};
 {const q=turn(4,0,26),b=(run(3,0,26),turn(4,0,-26));info('turning: '+(q.sharp*100).toFixed(1)+'% sharp steps a quarter turn, '+(b.sharp*100).toFixed(1)+'% about; stops '+(q.stop*100).toFixed(1)+'%, '+(b.stop*100).toFixed(1)+'%');
  ok(q.sharp<.04&&b.sharp<.05&&q.stop<.12&&b.stop<.12,'wheeling, each turns as a body does (his heading at his kind’s rate, the owner: "like unit really have physics"): sharp swings '+(q.sharp*100).toFixed(1)+'% a quarter turn, '+(b.sharp*100).toFixed(1)+'% about (once 19% and 22%, then 9% and 12%), stops '+(Math.max(q.stop,b.stop)*100).toFixed(0)+'% (once 11%)')}
 // (a man who cannot get to his place in MARCH_MOVE.formTry s stops trying and stands, the owner's rule: none is left still trying)
 run(3,0,18);run(6,0,0);run(t.MARCH_MOVE.formTry*2,0,0);{const D=A.units.filter(u=>u.goal&&!u.pivot).map(u=>[Math.hypot(u.goal.x-u.x,u.goal.y-u.y),u.gave,u.walking]),n=D.filter(q=>q[0]>=1.5).length;
  ok(n<=N*.15&&D.every(q=>q[0]<1.5||q[1]&&!q[2]&&q[0]<20),'turned and halted, they settle in their places again, or stand where they stopped trying ('+n+' of '+N+' off, the farthest '+off().toFixed(2)+' px)')}
 // (the army's own pace, as on a road (faster) and in woods (slower), a fresh army back where it began: in his place every man goes
 // at it, never faster (the parting's nudge aside), and none falls further behind)
 {Kit.goTo(at[0],at[1]);const B2=t.MarchArmy.of(P);B2.sync();for(let i=0;i<120;i++)B2.step(.05);const base=t.moveStep(t.MAP_BASE*t.travelMul(),.05,true),off2=()=>Math.max(...B2.units.filter(u=>u.goal&&!u.pivot).map(u=>Math.hypot(u.goal.x-u.x,u.goal.y-u.y)));
  for(let i=0;i<40;i++){P.x+=base;B2.step(.05)}const o0=off2();let over=0;
  for(const k of [1.4,.6])for(let i=0;i<40;i++){const pr=new Map(B2.units.map(u=>[u,[u.x,u.y]]));P.x+=base*k;B2.step(.05);for(const u of B2.units){if(u.pivot)continue;const p=pr.get(u);over=Math.max(over,Math.hypot(u.x-p[0],u.y-p[1])-Math.max(base,base*k))}}
  const o1=off2();ok(over<.75&&o1<=o0+base,'the army faster (a road) or slower (woods): every man at its step, never faster (most '+over.toFixed(2)+' px over, the parting\'s nudge), none further behind ('+o0.toFixed(1)+' then '+o1.toFixed(1)+' px off his place)')}
 // (a body: from a standstill he gathers speed over his kind's time, never at once; a rider slower than a man on foot)
 {const ft=t.marchKind('hum_foot'),kt=t.marchKind('hum_knight');ok(ft.t>0&&kt.t>ft.t&&kt.turn<ft.turn,'his kind’s body: a footman comes up to pace in '+ft.t.toFixed(2)+' s and turns '+ft.turn+' rad/s, a knight '+kt.t.toFixed(2)+' s and '+kt.turn+' rad/s')}
 // (his walk's frames: by the way he has walked, a frame each WALK.foot x WALK.step px, so his feet keep to the ground (8340389, the
 //  owner, 2026-11-07: "the sprite seems like they are floating due to speed and animation is not aligned"), a stride longer than a
 //  foot's travel (WALK.step > 1: "it seems too fast"); once by his walking time, 9 a second, his legs out of step with the ground)
 {let ch=0,n=0,px=0;const f=u=>t.marchSprite(u,P),S=t.WALK.foot*t.WALK.step;for(let i=0;i<60;i++){const pr=new Map(A.units.map(u=>[u,[f(u),u.walk||0]]));P.x+=1.3;A.step(.05);for(const u of A.units){if(u.pivot||!u.walking||!t.marchWalks(u))continue;const q=pr.get(u);n++;px+=(u.walk||0)-q[1];if(f(u)!==q[0])ch++}}
  const fps=ch/n/.05,per=ch/(px/S);
  ok(t.WALK.step>1&&per>.85&&per<=1.05,'marching, a man’s walk steps a frame each '+S.toFixed(2)+' px he walks ('+per.toFixed(2)+' frames to that; '+fps.toFixed(1)+' a second at this pace): his feet on the ground, his stride a little longer than his foot\'s travel')}
 // (a pack's man at its middle (no one's, march.js): he steps too, not sliding on one frame)
 {const m=t.asMonster({id:'wolf',x:P.x,y:P.y-60,hx:P.x,hy:P.y-60,lv:1,n:4,t:0,a:0,cool:0});t.W.monsters.push(m);const B3=t.MarchArmy.of(m),pv=B3.units.find(u=>u.row===B3.rows[0].id),fr=new Set();for(let i=0;i<30;i++){m.x+=1.3;B3.step(.05);fr.add(t.marchSprite(pv,m))}
  ok(pv&&pv.walking&&fr.size>=3,'a pack’s man at its middle walks as the pack moves ('+fr.size+' frames in 1.5 s; frozen on one, he slid)');t.W.monsters.splice(t.W.monsters.indexOf(m),1)}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
