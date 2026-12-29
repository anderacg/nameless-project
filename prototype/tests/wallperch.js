'use strict';
// Shooters on the wall (battle/ringworks.js RingWorks#keeps, perchStep; the owner, 2026-12-29: "Make sure the archers are placed
// on the wall for advantage, only retreat when they got attacked by melee"). In your defence of a wall your shooters stand at
// posts on its walk. They keep them: their captain gives them no order, and his blades at the wall's foot do not make them back
// off. Blades up on the walk by them: off the wall to the court at a run. The walk clear again: up to their posts again. Sent to
// a front by hand, the same (off that front once they fall back); an order of yours after they fell back, and they stay where you
// put them. The captain's shooters
// in the court go up again. The garrison's squads keep their own rules.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,SF=t.SIEGE_FRONTS,X=t.RING_FIGHT.perch,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,SF.on,t.CASUAL.on];
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;t.RING_FIGHT.on=f};
 const toast0=window.toast,said=[];window.toast=m=>{said.push(String(m))};
 try{
  set([true,true,true,true]);SF.on=true;t.CASUAL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();P.troops={hum_foot:10,hum_levy:6,archer:8};t.Router.holdings();
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')&&!t.hostileTo(z.owner)),
   p=t.TownWall.of(h).plan,gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2),L=W.lords.filter(l=>!l.dead&&l.fac!==h.owner&&l.fac!==P.fac)[0];
  const host=(n,a)=>Array(n).fill('hum_levy').concat(Array(a).fill('archer'));
  const besiege=(l,troops,sd=5)=>Object.assign(l,{inside:null,state:'siege',tgt:h.name,x:gx,y:gy+70,troops,cool:0,fight:null,sd,dead:false});
  const stay=()=>{Kit.world();P.home=h.name;Kit.goTo(h.x,h.y);const k=t.startStay(h);if(P.stay)P.stay.warned=true;return k};
  const ready=(l,troops)=>{if(!P.stay)stay();besiege(l,troops);t.WallStand.call(l,h);t.stayTick(.01);t.act('wall-defend');if(!B())t.act('fight');for(let i=0;i<4000&&B().muster&&B().muster.active;i++)t.updateBattle(.05);if(B().muster&&B().muster.active)B().muster.finish();return B()};
  h.gar=Math.max(h.gar,16);
  const b=ready(L,host(30,4)),w=b.works,F=b.fronts,k=w.unit,live=u=>u.hp>0&&!u.left,d=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
  const g=Object.values(b.groups).find(q=>q.player&&q.role==='arc'),men=()=>t.grpUnits(g.id).filter(live),up=()=>men().filter(u=>w.high(u.x,u.y)).length;
  const his=b.units.filter(u=>live(u)&&u.team===1),blades=his.filter(u=>!u.s.range),far={x:w.you.x,y:w.you.y+3000};
  // (the fight run s seconds with his men pinned: those of at where it puts them (and kept alive), the rest far off; no lull, so
  // he does not draw off)
  const run=(s,at=()=>null)=>{for(let i=0;i<s/.05&&!b.over;i++){his.forEach((u,j)=>{if(!live(u))return;const q=at(u,j);if(q)u.hp=u.max;u.x=(q||far).x;u.y=(q||far).y});b.lastHit=b.t;t.updateBattle(.05)}};
  // ---- placed on the wall, and kept there
  const pts=g.onWall.slice(),n0=men().length,s=pts[0].s,out={x:s?s.nx:0,y:s?s.ny:1};
  ok(!!g&&pts.length>0&&up()===n0&&w.keeps(g)&&t.aiHas(g),'your '+n0+' shooters stand at posts on the walk, their captain\'s');
  ok(!t.Commander.of(0).groups().arc.includes(g.id)&&Object.values(b.groups).filter(q=>q.post).every(q=>!w.keeps(q)),'he gives them no order: they keep their posts; the garrison\'s squads keep their own rules');
  t.beginFight();
  {const foot=(u,j)=>blades.includes(u)?{x:pts[j%pts.length].x+out.x*.7*k+out.y*(j%3-1)*6,y:pts[j%pts.length].y+out.y*.7*k-out.x*(j%3-1)*6}:null,q=foot(blades[0],0);
   ok(!w.high(q.x,q.y)&&d(q,pts[0])<X.near*k,'his blades stood at the wall\'s foot under them ('+Math.round(d(q,pts[0]))+' px off, not on the walk)');
   run(4,foot);ok(g.onWall&&!g.wallOff&&!g.backing&&g.order==='hold'&&up()===men().length,'four seconds: none backs off, every man still up at his post');}
  // ---- blades up on the walk by them: off the wall
  const near=w.allPosts().filter(q=>w.stand(q)&&!pts.includes(q)&&!q.top).sort((a,c)=>d(a,pts[0])-d(c,pts[0]))[0],one=u=>u===blades.find(live)?near:null;
  ok(near&&w.high(near.x,near.y)&&d(near,pts[0])<X.near*k,'one of his men up on the walk beside them');
  said.length=0;run(X.every*3,one);
  ok(!g.onWall&&!!g.wallOff&&d(g.wallOff,w.yard)<t.RING_FIGHT.yard.gap*2&&said.some(m=>/off the wall/.test(m)),'blades on the walk: off it, to the court ('+said[0]+')');
  {let s2=0;for(;s2<30&&up()>0;s2+=1)run(1,one);ok(up()===0&&men().length>0,'they come down ('+s2+' s), '+men().length+' of '+n0+' alive')}
  run(X.clear+2,one);ok(!g.onWall&&!!g.wallOff,'while he holds the walk they stay down');
  // ---- the walk clear again: up again
  run(X.clear+X.every*3);ok(!!g.onWall&&!g.wallOff&&g.onWall.every(q=>pts.includes(q)),'the walk clear '+X.clear+' s: back to their posts');
  {let s2=0;for(;s2<40&&up()<men().length;s2+=1)run(1);ok(up()===men().length,'every man up on the walk again ('+s2+' s)')}
  // ---- sent to a front by hand: the same; then an order of yours, and they stay where you put them
  {const lad=F.usable().find(f=>f.kind==='lad')||F.at('gate');F.send([g.id],lad.id);const mine=g.onWall?g.onWall.slice():[];
   ok(mine.length>0&&!t.aiHas(g)&&w.keeps(g),'sent to the '+lad.n.toLowerCase()+' by you: on the walk there, kept');
   {const there=()=>men().every(u=>w.high(u.x,u.y)&&mine.some(q=>d(u,q)<k));let s2=0;for(;s2<60&&!there();s2+=1)run(1);ok(there(),'they walk to their posts there ('+s2+' s)')}
   const by=w.allPosts().filter(q=>w.stand(q)&&!mine.includes(q)&&!q.top).sort((a,c)=>d(a,mine[0])-d(c,mine[0]))[0],on=u=>u===blades.find(live)?by:null;
   run(X.every*3,on);ok(!g.onWall&&!!g.wallOff&&F.of(g)===null,'blades on the walk: they fall back, off their front');
   run(X.clear+X.every*3);ok(!!g.onWall&&!g.wallOff&&g.onWall.every(q=>mine.includes(q)),'clear again: up to their posts there again ('+g.onWall.length+' of '+mine.length+' posts free)');
   run(X.every*3,on);t.Casual.give('hold',[g.id]);ok(!g.onWall&&!g.wallOff,'fallen back, then Hold from you: yours');
   run(X.clear+X.every*4);ok(!g.onWall,'and they stay where you put them')}
  // ---- the captain's shooters in the court: up again
  {F.free([g.id]);ok(t.aiHas(g)&&!!g.onWall&&w.keeps(g),'given to the captain: he sends them up onto the walk')}
  b.win=true;b.over=true;t.finishBattle();Kit.done({cont:true,world:true});
 }finally{window.toast=toast0;t.SiegePlan.close();set(keep);SF.on=keep[4];t.CASUAL.on=keep[5];t.WALL_STAND.on=true;G.wallStand=null}
});
