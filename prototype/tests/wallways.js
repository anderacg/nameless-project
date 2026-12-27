'use strict';
// The ways up onto a holding's walls and you on them (world/wallstairs.js WallStairs, world/wallwalk.js WallWays, WallWalk;
// doc/CASTLE_PARTS_DESIGN.md §3.4; the owner, 2026-12-27: "Make sure paths on walls are walkable and accessible via stairs or
// buildings e.g. guardhouse"): every walk of every walled holding reached from the ground by a stair, a tower's or a gatehouse's
// door; each stair inside its wall, on clear ground, out onto the walk; its foot reached from the gate. Then you: a tap on the walk
// takes you to the foot, up the steps and along, never set down from one place to another, seen but inside the towers; a tap on the
// ground brings you down by a way up and on to it; no walls for a holding hostile to you; a fight, a camp takes you off them.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,on0=t.TOWN_WALL.on,TILE=t.TILE,MW=t.MW;
 try{
  t.TOWN_WALL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z));
  const watch=z=>{const r=t.TownWall.of(z);t.TownWall.art(z,r);const w=new t.WallWatch(z);w.step(0,r);return w};
  const D=new Map(walled.map(z=>[z,watch(z)])),W=z=>t.WallWays.of(D.get(z));
  ok(walled.length>2&&walled.every(z=>W(z)),'ways laid on '+walled.length+' walled holdings');
  // ---- every walk reached
  const cut=[],none=[];for(const z of walled){const w=W(z),R=w.reach(w.feet.map(f=>[f,0]));if(!w.feet.length)none.push(z.name);const n=w.lanes.filter(n=>!R.D.has(n)).length;if(n)cut.push(z.name+' '+n+' of '+w.lanes.length)}
  ok(!none.length,'a way up in each ('+walled.map(z=>z.name+' '+W(z).feet.length).join(', ')+')'+(none.length?': none in '+none:''));ok(!cut.length,'every walk on every wall is reached from the ground'+(cut.length?': '+cut.join('; '):''));
  // ---- the stairs: inside the wall, on ground of its own, the walk at its head
  let bad=[],far=[];for(const z of walled){const p=t.TownWall.of(z).plan,S=t.WallStairs.of(p);for(const f of S.flights){const c=f.cells||[];for(const [x,y] of c){const i=y*p.S+x,k=p.tile(x,y);if(!p.inside(x,y)||p.block[i]||k<0||t.MapPlan.built(k)||t.MapPlan.water(k)){bad.push(z.name+' '+x+','+y);break}}if(!(f.z>10))bad.push(z.name+' height '+f.z)}
   for(const f of W(z).feet){const x=Math.floor(f.x/TILE),y=Math.floor(f.y/TILE);if(!t.walkTile(y*MW+x))far.push(z.name+' '+x+','+y)}}
  ok(!bad.length,'the stairs stand inside their walls on clear ground'+(bad.length?': '+bad.join('; '):''));ok(!far.length,'each foot is on ground you can walk'+(far.length?': '+far.join('; '):''));
  // ---- unseen only inside: no visible step longer than a stair's, none through the air
  let air=[];for(const z of walled)for(const n of W(z).nodes)for(const [m,l,hid] of n.to)if(!hid&&n.g&&m.g&&!n.top&&!m.top&&Math.abs(n.z-m.z)>2)air.push(z.name+' '+Math.round(n.z)+' to '+Math.round(m.z));
  ok(!air.length,'no step along a walk but at its height'+(air.length?': '+air.slice(0,4).join('; '):''));
  // ---- a tower's top: its archer and you behind the battlement, apart; you as high as the stone at any tilt of the 3D view
  const off=[],near=[];for(const z of walled)for(const g of W(z).k)if(g)for(const q of g.tops)if(!q.roof){const c=q.c,cx=g.ox+(c.x*16+c.T/2)/2,cy=g.oy+(c.y*16+c.T/2)/2,n=W(z).nodes.find(n=>n.top&&n.g===g&&n.z===q.z&&Math.hypot(n.x-q.x,n.y-q.y)<6),r=c.T/4;
    if(Math.hypot(q.x-cx,q.y+q.dz-cy)>r-3||n&&Math.hypot(n.x-cx,n.y+n.dz-cy)>r-3)off.push(z.name+' '+c.x+','+c.y);if(n&&Math.hypot(n.x-q.x,n.y+n.dz-q.y-q.dz)<4)near.push(z.name+' '+c.x+','+c.y)}
  ok(!off.length,'on a tower\'s top all stand behind its battlement'+(off.length?': '+off.slice(0,5).join('; '):''));ok(!near.length,'you beside its archer, not in him'+(near.length?': '+near.slice(0,5).join('; '):''));
  {const c=t.ctx,W3=t.World3D,live=W3.live,V=W3.V,tape=c.__tape;let dy;try{c.__tape={units:{on:true}};W3.live=()=>true;W3.V={rise:.6};dy=t.WallWalk.act({z:44}).dy}finally{c.__tape=tape;W3.live=live;W3.V=V}ok(dy===44,'your model is as high as the stone at any tilt ('+dy+' of 44)')}
  // ---- you on them: a holding of your own
  const z=walled.find(z=>t.WallStairs.of(t.TownWall.of(z).plan).flights.length>1)||walled[0],own=z.owner;z.owner='player';t.WallWatch.of.set(z,D.get(z));G.mode='world';G.ringIn=z;P.food=99;t.WORLD_BATTLE.on=true;t.GUIDE.on=false;
  const w=W(z),f=w.feet.find(f=>!f.to[0][2])||w.feet[0],R=w.reach([[f,0]]),goal=w.stand(w.lanes.filter(n=>!n.hid&&R.D.get(n)>120).sort((a,b)=>R.D.get(a)-R.D.get(b))[0]);
  const put=()=>{t.MarchArmy.jump(P,f.x+1,f.y+1);P.tx=P.ty=null;t.MarchArmy.of(P).sync();G.chase=G.follow=null;t.WallWalk.now=t.WallWalk.want=null};put();
  // (steps until until() or n moments; the longest leap seen and unseen)
  const run=(until,n=2400)=>{let leap=0,x=null,i=0,slope=0,hid=0;for(;i<n&&!until();i++){t.WallWalk.step(1/30);t.marchStep(1/30);t.MarchArmy.of(P).sync();const N=t.WallWalk.now;if(!N){x=null;continue}const u=N.u;if(x)leap=Math.max(leap,Math.hypot(u.x-x[0],u.y-x[1],u.z-x[2]));x=[u.x,u.y,u.z];if(u.slope)slope++;if(u.hid)hid++}return{i,leap,slope,hid}};
  const px=t.MAP_BASE*t.moveStep(1,1/30)*2+1;
  ok(t.WallWalk.go(z,w,goal),'told to a place on the walk of '+z.name);let r=run(()=>t.WallWalk.now&&!t.WallWalk.now.path.length);let N=t.WallWalk.now,u=N&&N.u;
  ok(u&&u.wall&&Math.hypot(u.x-goal.x,u.y-goal.y)<1&&Math.abs(u.z-goal.z)<1,'you stand there, '+(u?Math.round(u.z):'-')+' px up, after '+(r.i/30).toFixed(1)+' s');
  ok(r.slope>0,'up by the steps ('+r.slope+' moments on them)');ok(r.leap<px,'never set down from one place to another (longest step '+r.leap.toFixed(2)+' px)');
  ok(Math.hypot(P.x-f.x,P.y-f.y)<=t.WALL_WALK.near,'your band waits at the foot');ok(!!t.WallWalk.cam(),'the view follows you up there');
  // ---- along to the far side
  const far2=w.stand(w.lanes.filter(n=>!n.hid&&R.D.has(n)).sort((a,b)=>R.D.get(b)-R.D.get(a))[0]);t.WallWalk.go(z,w,far2);r=run(()=>!t.WallWalk.now||!t.WallWalk.now.path.length,6000);N=t.WallWalk.now;u=N&&N.u;
  ok(u&&Math.hypot(u.x-far2.x,u.y-far2.y)<1&&r.leap<px,'and along to the farthest place, by its towers ('+r.hid+' moments inside), after '+(r.i/30).toFixed(1)+' s');
  // ---- an order on the ground: down, back with the band, then on
  const g=w.feet.map(q=>[q,Math.hypot(q.x-P.x,q.y-P.y)]).sort((a,b)=>b[1]-a[1])[0][0];P.tx=g.x;P.ty=g.y;let down=null;r=run(()=>{const N=t.WallWalk.now;if(N&&!N.at&&N.home&&!down)down=[N.u.x,N.u.y];return !N},9000);
  ok(!t.WallWalk.now&&down&&w.feet.some(q=>Math.hypot(q.x-down[0],q.y-down[1])<12),'down by a way up'+(down?'':' (never came)')+', with your band after '+(r.i/30).toFixed(1)+' s');ok(r.leap<px,'walked all the way (longest step '+r.leap.toFixed(2)+' px)');
  for(let i=0;i<9000&&P.tx!=null;i++)t.marchStep(1/30);ok(Math.hypot(P.x-g.x,P.y-g.y)<12,'then on to where you were bound ('+Math.round(Math.hypot(P.x-g.x,P.y-g.y))+' px off)');
  // ---- off them at once for a camp; not up at all where you are no friend
  put();t.WallWalk.go(z,w,goal);run(()=>t.WallWalk.now&&t.WallWalk.now.u.z>5);P.camp={x:P.x,y:P.y};t.WallWalk.step(1/30);ok(!t.WallWalk.now,'a camp takes you off them');P.camp=null;
  put();P.tx=null;t.WallWalk.go(z,w,goal);P.tx=f.x+60;P.ty=f.y;t.WallWalk.step(1/30);ok(!t.WallWalk.want,'an order on the way there is the end of it');
  ok(t.WallWalk.may(z,D.get(z)),'your own walls are yours to walk');z.owner=null;z.angry=G.day+9;ok(!t.WallWalk.may(z,D.get(z)),'a hostile holding\'s are not');z.owner=own;z.angry=0
 }finally{t.TOWN_WALL.on=on0;t.WallWalk.now=t.WallWalk.want=null;t.WallWatch.of.clear()}
});
