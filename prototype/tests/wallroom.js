'use strict';
// Nobody in the walls (the owner, 2026-12-27: "Make sure all units not clipping with walls etc."): what a ring draws past its shut tiles
// in the 3D view is a footing (gfx/buildings3d.js Walls3D.foot, world/wallstairs.js 'walls'), in the 2D view none; every gate keeps its
// lane, walked both ways by a band and by a single walker; a siege's man pressed to a pier is drawn beside it (footgrid.js
// room, gfx/world3d.js room), his place in the fight his own; a mount's room and turn (march.js marchClear, marchSwing); an animal in a
// thing steps out of it (footgrid.js leave).
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W3=t.WORLD3D,V=t.World3D,FG=t.FootGrid,L3=t.Walls3D,on0=W3.on,st0=V.state,wl0=V.walls,own=Object.getOwnPropertyDescriptor(V,'walls'),TL=t.TILE;
 if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',W3.lib,false);q.send();(0,eval)(q.responseText)}
 try{
  t.TOWN_WALL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();W3.on=true;V.state='ready';
  const rings=new Map();V.walls={rings,footing:L3.prototype.footing,lanes:L3.prototype.lanes,deckOf:L3.prototype.deckOf};
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z));
  // ---- read off the models, a module at a time, none till all are read
  const late=[],none=[],F=new Map();let boxes=0;
  for(const z of walled){const r=t.TownWall.of(z),A=t.TownWall.art(z,r);rings.set(z,{A});const first=L3.foot(z,r,A);if(first===null&&V.walls.footing(z).length)late.push(z.name);
   let n=0;while(!L3.foot(z,r,A)&&n++<2000);const f=V.walls.footing(z);F.set(z,f);boxes+=f.length;if(!f.length)none.push(z.name)}
  ok(t.footView()===3&&walled.length>2&&!none.length,walled.length+' walled holdings, '+boxes+' boxes past their shut tiles'+(none.length?': none at '+none:''));
  ok(!late.length,'a ring half read has no footing yet');
  // ---- in the 3D view only
  {const z=walled[0],b=F.get(z)[0],a=[b.x-4,b.y-4,b.x+b.w+4,b.y+b.h+4],K=t.Footings.kinds.find(k=>k.name==='walls'),n3=K.boxes(...a).length;W3.on=false;const n2=K.boxes(...a).length;W3.on=true;ok(n3>0&&n2===0,'a footing in the 3D view ('+n3+'), none in the 2D one ('+n2+')')}
  // ---- each gate's lane clear, and open to a band and to a single walker from end to end
  const over=[],shutB=[],shutW=[];let lanes=0,gates=0;
  for(const z of walled){const Q=V.walls.lanes(z),r=t.TownWall.of(z);gates+=r.plan.gates.length;if(Q.length<r.plan.gates.length)over.push(z.name+' '+Q.length+' lanes, '+r.plan.gates.length+' gates');
   for(const l of Q){lanes++;if(F.get(z).some(b=>b.x<l.x+l.w-.01&&b.x+b.w>l.x+.01&&b.y<l.y+l.h-.01&&b.y+b.h>l.y+.01))over.push(z.name+' '+(l.x|0)+','+(l.y|0));
    const up=l.h>l.w,out=t.MARCH_FOOT.lane.out,cx=l.x+l.w/2,cy=l.y+l.h/2,g=new t.MarchGround(P,[{x:cx-60,y:cy-60},{x:cx+60,y:cy+60}]);let sb=0,sw=0;
    for(let s=out;s<(up?l.h:l.w)-out;s+=2){const x=up?cx:l.x+s,y=up?l.y+s:cy,k=Math.floor(y/TL)*t.MW+Math.floor(x/TL);if(!t.walkTile(k))continue;let o=0,q=0;for(const d of [-2,2]){const X=up?x+d:x,Y=up?y:y+d;if(g.open({x:X,y:Y}))o++;if(!FG.at(X,Y))q++}if(!o)sb++;if(!q)sw++}
    if(sb)shutB.push(z.name+' '+(cx|0)+','+(cy|0)+': '+sb);if(sw)shutW.push(z.name+' '+(cx|0)+','+(cy|0)+': '+sw)}}
  ok(!over.length,lanes+' lanes for '+gates+' gates, no pier in one'+(over.length?': '+over.slice(0,5).join('; '):''));
  ok(!shutB.length,'each open to a band from end to end'+(shutB.length?': '+shutB.slice(0,5).join('; '):''));ok(!shutW.length,'and to one walking alone'+(shutW.length?': '+shutW.slice(0,5).join('; '):''));
  // ---- where a siege's man is drawn: beside a pier, never in it; in the open where he is
  {let n=0,inn=0,far=0,moved=0;const R=V.ROOM.foot,cs=t.FOOT_WALK.cell;for(const z of walled)for(const l of V.walls.lanes(z)){const cx=l.x+l.w/2,cy=l.y+l.h/2,up=l.h>l.w;for(let s=-6;s<=6;s+=3)for(let d=-7;d<=7;d+=1){const x=up?cx+d:cx+s,y=up?cy+s:cy+d,q=FG.room(x,y,R);n++;if(FG.at(q.x,q.y))inn++;const m=Math.hypot(q.x-x,q.y-y);if(m>t.FOOT_WALK.room+R+.01)far++;if(m>.01)moved++}}
   ok(moved>0&&!inn&&!far,n+' places across the gates\' tiles: '+moved+' drawn aside, '+inn+' still in a pier, '+far+' moved too far');
   const z=walled[0],o={x:z.x,y:z.y};let a=null;for(let k=0;k<400&&!a;k++){const x=z.x-200+(k%20)*20,y=z.y-200+Math.floor(k/20)*20;let c=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)c+=FG.at(x+u*cs,y+v*cs)||t.TownWall.at(Math.floor((x+u*cs)/TL),Math.floor((y+v*cs)/TL))?1:0;if(!c)a={x,y}}
   const q=a&&FG.room(a.x,a.y,R);ok(q&&q.x===a.x&&q.y===a.y,'one in the open is drawn where he is');
   const l=V.walls.lanes(z)[0],up=l.h>l.w,p=up?{x:l.x-3,y:l.y+l.h/2}:{x:l.x+l.w/2,y:l.y-3},e={wx:p.x,y:p.y,id:{x:0,y:0,z:0,s:{}}},d=V.room(e,true),w=V.room({...e,id:{...e.id,z:20}},true),h=V.room({...e,id:{...e.id,lifted:true}},true);
   ok(w.x===p.x&&w.y===p.y&&h.x===p.x&&h.y===p.y,'one up on the wall or a ladder stays there');ok(e.wx===p.x&&e.id.x===0&&!FG.at(d.x,d.y),'his own place in the fight is not touched')}
  // ---- a mount: more room off walls; no nose in a pier, but it turns back
  {const h=Object.keys(t.ST).find(k=>t.ST[k].mounted),f=Object.keys(t.ST).find(k=>!t.ST[k].mounted&&!t.ST[k].beast);ok(t.marchClear({type:h})-t.marchBody({type:h})/2===t.MARCH_MOVE.nose&&t.marchClear({type:f})===t.marchBody({type:f})/2,'a mount keeps '+t.MARCH_MOVE.nose+' px more off walls, a man on foot as before');
   W3.on=false;ok(t.marchClear({type:h})===t.marchBody({type:h})/2,'in the 2D view as before');W3.on=true;
   const nav={contains:()=>true,open:p=>Math.abs(p.x)<4},u={type:h,x:0,y:0,dir:Math.PI/2},m={...u,type:f},turn=(o,to)=>{for(let i=0;i<60;i++)o.dir=t.marchSwing(o,to,.05,nav);return o.dir};
   const a=turn({...u},0),b=turn({...m},0),c=turn({...u},-Math.PI/2),d=v=>Math.abs(Math.atan2(Math.sin(v),Math.cos(v)));
   ok(Math.abs(Math.cos(a)*t.MARCH_MOVE.long[0])<4.01&&d(b)<.05,'in a passage 8 px wide a mount doesn\'t swing across it, a man on foot does');ok(c===Math.PI/2,'it is told to turn back: it stops for it')}
  // ---- a mount turning back in a gate rears and wheels, in the middle of it; in the open it just turns
  {const h=Object.keys(t.ST).find(k=>t.ST[k].mounted),W=t.MARCH_WHEELS,K=t.MARCH_MOVE,nav={contains:()=>true,open:p=>Math.abs(p.x)<4},wide={contains:()=>true,open:()=>true},one=p=>p.x>-6.5,D=.02,back=(u,to,n)=>{let low=0,up=0,i=0;for(;i<200;i++){const w=W.get(u);if(w){if(!t.marchFits(u,u.dir,n)){if(w.up&&t.marchRise(w)<.99)low++;up=Math.max(up,t.marchRise(w))}t.marchWheel(u,D)}else{if(i&&Math.cos(u.dir-to)>.99)break;u.dir=t.marchSwing(u,to,D,n)}}return{low,up,s:i*D}};
   const u={type:h,x:1.5,y:0,dir:Math.PI/2},o={...u,x:0};t.marchSwing(u,-Math.PI/2,D,nav);const w=W.get(u);ok(w&&w.up&&Math.abs(Math.abs(w.mid)-1.5)<=.5&&!W.has({...u}),'it wheels in the middle of the passage, '+(w&&w.mid)+' px off its place; a copy of it does not');
   const r=back(o,-Math.PI/2,nav);ok(!r.low&&r.up>.99&&Math.cos(o.dir+Math.PI/2)>.99&&!W.has(o)&&r.s<K.wheel+.2,'it is up on its hind legs all the while it stands across, and round in '+r.s.toFixed(2)+' s');
   const q={...o,dir:Math.PI/2},f=back(q,-Math.PI/2,wide);ok(!f.up&&Math.cos(q.dir+Math.PI/2)>.99,'in the open it turns as before');
   const z={type:h,x:0,y:0,dir:Math.PI/2+.3},side={contains:()=>true,open:one};t.marchSwing(z,-Math.PI/2+.1,D,side);const y=W.get(z);ok(y&&!y.up&&y.by<0,'by a wall its nose would meet it goes round by the open side, not up');
   const c={type:h,x:-1,y:0,dir:.9},m={...c,dir:null},e={x:0,y:0,dir:1};for(let i=0;i<60;i++)t.marchSettle(c,e,.05,nav);t.marchSettle(m,e,.05,nav);ok(t.marchFits(c,c.dir,nav)&&t.marchFits(m,m.dir??0,nav),'one halted or set down there stands along it')}
  // ---- every gate clears a rider: its opening, and its portcullis drawn up in it
  {const D=t.DEFENCES,low=[],G=D.gate,ST=Object.values(t.PX.DEFENCE.styles||{}),sets=[[D.base.wall,D.base.gate],[D.base.wall,D.base.road],[D.base.wall,D.base.postern],...Object.values(D.kits).flatMap(k=>[k.gate,k.road,k.postern].map(g=>[[k.wall],[g]]))];
   for(const [ws,gs] of sets)gs.forEach((g,i)=>{if(!G[g].arch)return;for(const s of [null,...ST]){const w={...D.wall[ws[i]],...(s?.wall?.[ws[i]]||{})},r={...G[g],...(s?.gate?.[g]||{})},h=Math.min(w.z+r.rise-3,r.arch[1]);if(h<D.rider)low.push(ws[i]+'/'+g+' '+h)}});
   ok(!low.length,'every gate of every wall clears '+D.rider+' px, a rider'+(low.length?': '+low.slice(0,4):''))}
  // ---- two of a group in each other's way trade places; one in his place never does
  {const A=t.MarchArmy.prototype,u=(x,g,i)=>({x,y:0,goal:{x:g,y:0},index:i,row:0,type:'hum_knight'}),a=u(15,0,0),b=u(8,12,1),c=u(40,40,2),M={units:[a,b,c]};
   ok(A.trade.call(M,a)&&a.index===1&&b.index===0&&a.goal.x===12&&b.goal.x===0&&c.index===2,'two short of their places in each other\'s way trade them');ok(!A.trade.call(M,a),'and once only')}
  // ---- an animal in a thing steps out of it
  {const z=walled.find(z=>F.get(z).length>20),l=V.walls.lanes(z)[0];let p=null;for(const b of F.get(z)){const x=b.x+b.w/2,y=b.y+b.h/2;if(FG.at(x,y)&&!FG.at(FG.off(x,y,t.FOOT_WALK.leave).x,FG.off(x,y,t.FOOT_WALK.leave).y)&&!t.TownWall.at(Math.floor(x/TL),Math.floor(y/TL))){p={x,y};break}}
   if(p){P.x=p.x+80;P.y=p.y+80;const c={...p};let i=0;for(;i<80&&t.FootWalk.leave(c,.6);i++);ok(i>0&&!FG.at(c.x,c.y)&&Math.hypot(c.x-p.x,c.y-p.y)<=t.FOOT_WALK.leave+2,'a beast in a tower\'s foot at '+z.name+' walks out in '+i+' steps')}else info('no footing with open ground by it')}
  // ---- up on the walk in a siege: drawn where his feet are, clear of the parapet's stone (the owner, 2026-12-27; left then, 2026-12-28)
  {const z=walled.find(z=>z.name==='Ashford')||walled[0],r=t.TownWall.of(z),A=rings.get(z).A,q=t.TownWall.of(z).plan,gt=q.gates.find(o=>o.side==='S')||q.gates[0],[gx,gy]=q.px(gt.x+gt.w/2,gt.y+gt.h/2);
   ok(A._deck||L3.deck(z,r,A,1)===null,'what stands on a ring\'s walk is read a few pieces a call: none till all are');let D=null,k=0;while(!(D=V.walls.deckOf(z))&&k++<4000);
   const all=new Set();for(const L of D.at.values())for(const o of L)all.add(o);ok(all.size>50&&[...all].every(o=>Math.min(o.w,o.h)<=L3.DECK.thin),z.name+': '+all.size+' thin things stand on its walk (parapets, kerbs, rails)');
   t.Timed.of(P,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(gx,gy+56);P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');Kit.engage();
   try{const w=t.B.works,Wd=t.B.world,R=V.ROOM.foot,pen=(x,y)=>R-L3.near(D,x,y,R),man=p=>({x:p.x,y:p.y,lifted:true,s:{}});let n=0,in0=0,in1=0,off=0,far=0,dep=0;
    for(const p of w.posts()){const u=man(p),m=Wd.world(u),e={wx:m.x,y:w.footOf(u),id:u},d=V.room(e,true),f=Wd.field({x:d.x,y:d.py});n++;if(pen(m.x,m.y)>.01)in0++;if(pen(d.x,d.py)>.01)in1++;if(!w.high(f.x,f.y))off++;if(Math.hypot(d.x-m.x,d.py-m.y)>L3.DECK.wide+.01)far++;if(d.y!==e.y)dep++}
    ok(n>100&&in0>n/2,n+' battlement posts, '+in0+' of them in the parapet\'s stone as the fight has them');ok(in1<=n*.02&&!off&&!far,'drawn: '+in1+' still touch it (a tower\'s body over the post), '+off+' off the walk, '+far+' further than '+L3.DECK.wide+' px from his place');
    ok(!dep,'his depth among the pictures is his depth line still');
    const p=w.posts()[0],u=man(p),m=Wd.world(u),d=V.room({wx:m.x,y:w.footOf(u),id:u},true),c=V.room({wx:m.x,y:m.y,id:{x:p.x,y:p.y,s:{}}},true);
    ok(u.x===p.x&&u.y===p.y&&d.py!=null,'his place in the fight is not touched');ok(c.py==null&&c.x===m.x&&c.y===m.y,'one not up on it (on a ladder still) is placed as before');
    // (a tower's top (the owner, 2026-12-28: "check clipping units above tower roof"): each of its places drawn clear of what stands on its floor, cut at the fight's height for him)
    {const tops=w.tops().filter(T=>!T.roof);let k=0,none=0,t0=0,t1=0,out=0;
     for(const T of tops)for(const s of T.slots){const u={...man(s),z:w.towerAt(s.i).z},m=Wd.world(u),tp=L3.topAt(D,m.x,m.y);k++;if(!tp){none++;continue}
      const Wr=w.wardOf(s.i),h=tp.C.w+(u.z-(Wr?Wr.z:w.z))*t.WORLD_BATTLE.sprite/Wd.scale,C={at:L3.topCut(tp.R,tp.aslant,tp.C,h)},d=V.room({wx:m.x,y:w.footOf(u),id:u},true);
      if(L3.near(C,m.x-tp.ox,m.y-tp.oy,R)<R-.01)t0++;if(L3.near(C,d.x-tp.ox,d.py-tp.oy,R)<R-.01)t1++;if(Math.hypot(d.x-m.x,d.py-m.y)>L3.DECK.wide+.01)out++}
     ok(tops.length>3&&k>50&&!none,tops.length+' open tower tops, '+k+' places on them, each on a tower its deck knows'+(none?': '+none+' not':''));
     ok(t0>0&&!t1&&!out,t0+' of them touch its parapet or a turret as the fight has them; drawn, '+t1+' do, '+out+' further than '+L3.DECK.wide+' px from his place')}
   }finally{t.B=null;t.fieldDone();P.siege=null;G.bes=null;Kit.world()}}
  ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{W3.on=on0;V.state=st0;if(own)V.walls=wl0;else delete V.walls;FG.map.clear()}
});
