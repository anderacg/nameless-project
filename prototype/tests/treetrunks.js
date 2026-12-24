'use strict';
// Trees have a small collision (the owner, 2026-12-22: "Make sure trees have small collision"): a tree stops a walker at its trunk
// (world/march.js MARCH_FOOT.trunk, trunkHold; the trees read off the painted land: world/ground.js WorldGround.trunksNear), not
// at its crown, for an army's men on the map (MarchArmy treeStep) and the soldiers of a fight on the map (battle/worldbattle.js
// WorldBattleArea trees); the 3D view's trees stand on the same feet (gfx/trees3d.js). Before (seed 1): no tree blocked anything,
// a 61-man army crossing the densest wood stood inside a trunk's width (INFO "before") man-steps out of every hundred.
// The march's half is tested here switched on (MARCH_FOOT.trunk.march), whichever way the table has it.
Kit.suite(({ok,info})=>{
 const t=T,TL=t.TILE,WA=t.WorldArt,WG=t.WorldGround,P=t.P,G=t.G,X=t.MARCH_FOOT.trunk,r=X.r,N=[];
 // (the densest 24 x 7 tiles of forest: its middle-left tile, how many of them are forest)
 const wood=()=>{const W=24,H=7,M=t.MW+1,F=new Int32Array(M*(t.MH+1));for(let y=0;y<t.MH;y++)for(let x=0;x<t.MW;x++)F[(y+1)*M+x+1]=(t.tAt(x,y)===t.T_FOREST&&!t.WM.edge[y*t.MW+x]&&!t.occAt(x,y)?1:0)+F[y*M+x+1]+F[(y+1)*M+x]-F[y*M+x];
  let best=null,bn=-1;for(let ty=4;ty+H<t.MH-4;ty++)for(let tx=4;tx+W<t.MW-4;tx++){const n=F[(ty+H)*M+tx+W]-F[ty*M+tx+W]-F[(ty+H)*M+tx]+F[ty*M+tx];if(n>bn){bn=n;best=[tx+1,ty+3,n]}}return best};
 const paint=(x0,y0,x1,y1)=>{for(let cy=Math.floor(y0/t.CHUNK);cy<=Math.floor(y1/t.CHUNK);cy++)for(let cx=Math.floor(x0/t.CHUNK);cx<=Math.floor(x1/t.CHUNK);cx++)WA.chunk(cx,cy)};
 const recAt=(x,y)=>WA.chunks.get(Math.floor(y/t.CHUNK)*WA.cols+Math.floor(x/t.CHUNK));
 const in3D=fn=>{const on=t.WORLD3D.on,st=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='ready';try{return fn()}finally{t.WORLD3D.on=on;t.World3D.state=st}};
 // (px from (x, y) to the nearest trunk's foot, 9 when none within 6)
 const near=(x,y)=>WG.trunksNear(x,y,6,N)?Math.hypot(N[0]-x,N[1]-y):9;
 const start=()=>{Kit.begin('soldier',1);Kit.clear();Kit.world();t.WORLD_BATTLE.on=true;t.GUIDE.on=false;const [tx,ty,n]=wood(),x=tx*TL+8,y=ty*TL+8;Kit.goTo(x,y);paint(x-200,y-200,x+600,y+200);return{x,y,n,tx,ty}};

 // --- the trees: read off the painted land, where the view draws them ---
 let W=start();const c=recAt(W.x,W.y),feet=c.props.filter(p=>p.tree);
 info('the densest wood: tile '+W.tx+','+W.ty+' ('+W.n+' of 168 tiles forest); its chunk '+c.cx+','+c.cy+' at '+c.fr+' fine px (the scene\'s '+t.sceneRes()+'): '+c.props.length+' props, '+feet.length+' trees');
 ok(feet.length>100&&WG.stood(c)===c,'a painted wood has its trees standing ('+feet.length+' in one chunk)');
 {let miss=0;for(const p of feet)if(!WG.trunksNear(p.x,p.y,.5,N)||Math.hypot(N[0]-p.x,N[1]-p.y)>1e-3)miss++;
  ok(!miss,'every tree is found at its own foot'+(miss?': '+miss+' not':''));
  const all=[];for(const k of WA.chunks.values())if(WG.stood(k)){const K=WG.trunksOf(k);for(let i=0;i<K.X.length;i++)all.push({x:K.X[i],y:K.Y[i]})}// (the trees' feet, and the discs of the boulders and logs among them: tests/solidprops.js)
  // (against a plain scan of every tree, at points across the wood and along its chunk's edges)
  const ex=Math.round(W.x/t.CHUNK)*t.CHUNK,ey=Math.round(W.y/t.CHUNK)*t.CHUNK,pts=[];for(let i=0;i<300;i++)pts.push([W.x-150+i*37%500,W.y-100+i*53%200]);
  for(let i=0;i<120;i++){pts.push([ex-4+i%9,W.y-150+i*7%300]);pts.push([W.x-100+i*11%400,ey-4+i%9])}
  let bad=0,seen=0;for(const [x,y] of pts){const n=WG.trunksNear(x,y,6,N),B=all.filter(p=>Math.hypot(p.x-x,p.y-y)<6);seen+=n;let okp=n===B.length;
   for(let k=0;okp&&k<n;k++){if(!B.some(p=>Math.abs(p.x-N[2*k])<1e-3&&Math.abs(p.y-N[2*k+1])<1e-3))okp=false;if(k&&Math.hypot(N[2*k]-x,N[2*k+1]-y)<Math.hypot(N[2*k-2]-x,N[2*k-1]-y)-1e-6)okp=false}if(!okp)bad++}
  ok(!bad&&seen>200,'the trees near a point are those of a plain scan, the nearest first, across chunks\' edges too ('+pts.length+' points, '+seen+' trees)'+(bad?': '+bad+' differ':''));
  ok(WG.trunksOf(c)===WG.trunksOf(c)&&WG.trunksNear(W.x,W.y,6,N)>=0,'a chunk\'s trees are sorted into their buckets once, and a look makes nothing');
  // (2D: only a chunk at the scene's fine px has standing trees; the 3D view stands the trees of any chunk)
  const fr=c.fr;try{c.fr=1;ok(!WG.stood(c)&&in3D(()=>WG.stood(c))===c,'trees block where they are drawn standing: not on the 2D map\'s coarse land, on any the 3D view has')}finally{c.fr=fr}
  const D=feet.map(p=>{let m=99;for(const q of feet)if(q!==p)m=Math.min(m,Math.hypot(q.x-p.x,q.y-p.y));return m}).sort((a,b)=>a-b);
  info('a tree to its nearest neighbour: least '+D[0].toFixed(1)+', middle '+D[D.length>>1].toFixed(1)+', most '+D[D.length-1].toFixed(1)+' px; nearer than two trunks\' room ('+(2*r)+' px): '+Math.round(100*D.filter(d=>d<2*r).length/D.length)+'%')}

 // --- the rule, among trunks set by hand (a walker of 12 px/s from a to b: s it took, the nearest he came, px walked) ---
 const ox=c.cx*t.CHUNK+200.25,oy=c.cy*t.CHUNK+200.25,keep=c.props;
 const set=L=>{c.props=L.map(([x,y])=>({x:ox+x,y:oy+y,kind:'tree',tree:{sp:'oak',v:0}}))};
 const walk=(a,b,id=2,secs=12,spd=12)=>{const M={x:ox+a[0],y:oy+a[1],id},m={},bx=ox+b[0],by=oy+b[1];let now=0,min=9,len=0,side=0,met=0;
  for(let i=0;i<secs*30;i++){const dx=bx-M.x,dy=by-M.y,d=Math.hypot(dx,dy);if(d<.3)return{t:now,min,len,side,met,m};const wx=M.x,wy=M.y,l=Math.min(d,spd/30);M.x+=dx/d*l;M.y+=dy/d*l;
   if(t.trunkHold(M,m,wx,wy,now))met++;len+=Math.hypot(M.x-wx,M.y-wy);now+=1/30;if(!(m.byTree&&m.byTree.free))min=Math.min(min,near(M.x,M.y));if(Math.abs(M.y-oy)>Math.abs(side))side=M.y-oy}
  return{t:null,min,len,side,met,m,at:[M.x-ox,M.y-oy]}};
 const say=o=>(o.t==null?'never there (left at '+o.at.map(v=>v.toFixed(1))+')':o.t.toFixed(2)+' s')+', '+o.len.toFixed(1)+' px walked, nearest '+o.min.toFixed(2)+' px';
 try{
  set([[0,0]]);
  const a=walk([-10,0],[10,0],2),b=walk([-10,0],[10,0],3),free=20/12;
  ok(a.t!=null&&b.t!=null&&a.min>=r-.03&&b.min>=r-.03&&a.t<free+.5&&b.t<free+.5,'walking dead on at a trunk, he goes round it and on: '+say(a)+' (straight: '+free.toFixed(2)+' s)');
  ok(a.side*b.side<0,'two dead on at it go round by either side (by their ids, no dice): '+a.side.toFixed(2)+' and '+b.side.toFixed(2)+' px');
  const g=walk([-10,.7],[10,.7]);ok(g.t!=null&&g.min>=r-.03&&g.side>0&&g.t<free+.4,'walking at its side, he slides round by that side: '+say(g));
  // (under the crown: 2 px from the foot nothing is met; an oak's crown is some 8 px across)
  const u=walk([-10,2],[10,2]);ok(u.t!=null&&!u.met&&Math.abs(u.len-20)<.31,'under its crown, '+(2-r).toFixed(1)+' px past the trunk\'s room, he walks straight on: '+say(u));
  set([[0,-1.7],[0,1.7]]);const gap=walk([-10,0],[10,0]);ok(gap.t!=null&&!gap.met&&gap.min>=r,'two trees 3.4 px apart: he walks between them untouched: '+say(gap));
  set([[0,-.8],[0,.8]]);const nook=walk([-10,0],[10,0]);ok(nook.t!=null&&nook.min>=r-.03&&nook.t<free+1,'two trunks grown together (1.6 px apart): out of the nook between them and round: '+say(nook));
  set([[1.11,-1.01],[1.61,.49]]);const nk=walk([-10,0],[10,0]);ok(nk.t!=null&&nk.min>=r-.03&&nk.t<free+1,'the nook a man of the march stood in for good, as this was first made: he is round it: '+say(nk));
  set([-5,-3,-1,1,3,5].map(y=>[0,y]));const wall=walk([-10,0],[10,0]);ok(wall.t!=null&&wall.min>=r-.03&&wall.t<free+2,'a row of six trunks 2 px apart: along it and round its end: '+say(wall));
  set([[0,-4],[0,-2],[0,0],[0,2],[0,4],[-2,-4],[-4,-4],[-2,4],[-4,4]]);const cup=walk([-10,0],[10,0]);ok(cup.t!=null&&cup.t>=X.most&&cup.t<free+X.most+2,'a cup of nine trunks open towards him holds him no longer than '+X.most+' s of going round: then he steps through: '+say(cup));
  // (shut in: a ring he cannot leave between its trunks; let through after most s, and only then)
  const ring=Array.from({length:8},(_,k)=>[2.2*Math.cos(k*Math.PI/4),2.2*Math.sin(k*Math.PI/4)]);set(ring);
  const out=walk([0,0],[12,0]);ok(out.t!=null&&out.t>=X.most&&out.t<X.most+3,'set down inside a ring of trunks, he is let through after '+X.most+' s of going round in it, and gets away: '+say(out));
  ok(out.m.byTree&&!out.m.byTree.free,'and once '+X.pass+' px off, trunks stop him again');
  // (standing in a trunk as the game loads, or set down in one: out beside it at once, moving or not)
  set([[0,0]]);
  for(const [nm,q] of [['on its foot',[0,0]],['inside it',[.6,.3]]]){const M={x:ox+q[0],y:oy+q[1],id:4},m={};t.trunkHold(M,m,M.x,M.y,0);const d0=near(M.x,M.y);
   const M2={x:ox+q[0]+.4,y:oy+q[1],id:5};t.trunkHold(M2,{},ox+q[0],oy+q[1],0);ok(d0>=r-.03&&near(M2.x,M2.y)>=r-.03,'one who stands '+nm+' is out beside it at once, standing ('+d0.toFixed(2)+' px) or stepping ('+near(M2.x,M2.y).toFixed(2)+' px)')}
  {const M={x:ox+30,y:oy,id:6};ok(t.trunkHold(M,{},ox-30,oy,0)===false&&M.x===ox+30,'set down far past it (60 px, no step): he lands where he was put');
   const L={x:ox+8,y:oy,id:6};t.trunkHold(L,{},ox-3,oy,0);ok(L.x<ox&&near(L.x,L.y)>=r-.03,'a long step (11 px in one) does not jump it: stopped at its rim ('+(L.x-ox).toFixed(2)+', '+(L.y-oy).toFixed(2)+')')}
  {const q=t.trunkOff({x:ox+.5,y:oy+.2}),q2=t.trunkOff({x:ox+4,y:oy});ok(near(q.x,q.y)>=r&&q2.x===ox+4&&q2.y===oy,'a place in a trunk is moved out beside it ('+near(q.x,q.y).toFixed(2)+' px off), one clear of it left')}
  X.on=false;try{const M={x:ox+.4,y:oy,id:2};ok(t.trunkHold(M,{},ox,oy,0)===false&&M.x===ox+.4,'the switch off: walked through, as before')}finally{X.on=true}
 }finally{c.props=keep}

 // --- an army through the densest wood, and halted in it (march: on for these, put back after) ---
 const marched=X.march;
 const march=(on,troops,go,rest)=>{W=start();X.on=on;X.march=true;try{P.troops={...troops};delete P.army.march;
   const a=t.MarchArmy.of(P);a.ground=null;const o={n:0,steps:0,ms:0,worst:0,in:0,deep:0,least:9,manSteps:0,stuck:0,q:0,flown:0},last=new Map();let time=0;
   for(let i=0;i<go+rest;i++){if(i<go)P.x+=.4;const t0=performance.now();a.step(1/30);const d=performance.now()-t0;o.ms+=d;o.worst=Math.max(o.worst,d);o.steps++;time+=1/30;o.q+=a.queries;
    for(const u of a.units){if(u.dead)continue;o.manSteps++;const free=u.byTree&&u.byTree.free;if(free)o.flown++;const d=near(u.x,u.y);if(!free&&i>1){if(d<r-.05)o.in++;if(d<r/2)o.deep++;o.least=Math.min(o.least,d)}
     let k=last.get(u);if(!k)last.set(u,k={x:u.x,y:u.y,t:time});if(Math.hypot(u.x-k.x,u.y-k.y)>.5||!u.goal||Math.hypot(u.goal.x-u.x,u.goal.y-u.y)<=2||i>=go){k.x=u.x;k.y=u.y;k.t=time}else if(time-k.t>4){o.stuck++;k.t=time}}}
   const L=a.units.filter(u=>!u.dead&&u.goal&&Math.hypot(u.x-u.goal.x,u.y-u.goal.y)>2);o.n=a.units.length;o.left=L.length;o.gave=a.units.filter(u=>u.gave).length;o.far=Math.max(...a.units.map(u=>Math.hypot(u.x-P.x,u.y-P.y)));o.gone=Math.hypot(P.x-W.x,P.y-W.y);return o}finally{X.on=true;X.march=marched}};
 const tell=o=>o.n+' men, '+o.steps+' steps: '+(o.ms/o.steps).toFixed(3)+' ms a step (worst '+o.worst.toFixed(1)+'), '+(o.q/o.steps).toFixed(2)+' searches a step; in a trunk\'s room '+o.in+' of '+o.manSteps+' man-steps ('+(100*o.in/o.manSteps).toFixed(1)+'%; within half of it '+o.deep+'; nearest '+o.least.toFixed(2)+' px), stuck 4 s '+o.stuck+', let through '+o.flown+'; halted: '+o.left+' off their places, '+o.gave+' gave theirs up, the farthest '+o.far.toFixed(0)+' px from the middle; the party went '+o.gone.toFixed(0)+' px';
 const army={hum_foot:30,hum_bow:15,hum_knight:15};march(true,army,90,0);const off=march(false,army,600,240),on=march(true,army,600,240);// (the first: a short one to warm the code, not timed)
 info('before (trunks off): '+tell(off));info('now: '+tell(on));
 ok(off.in>on.manSteps/200&&off.deep>0,'before, the army walked through the trunks ('+(100*off.in/off.manSteps).toFixed(1)+'% of its man-steps in one)');
 ok(on.in===0&&on.deep===0,'now no man of 61 is in a trunk at any step of the march through the densest wood (nearest '+on.least.toFixed(2)+' of '+r+' px)');
 ok(on.flown<on.manSteps/1000,'and the way through for one held too long is seldom taken ('+on.flown+' of '+on.manSteps+' man-steps)');
 ok(on.stuck===0&&on.gone>.9*off.gone,'none is stuck and the army goes as far ('+on.gone.toFixed(0)+' of '+off.gone.toFixed(0)+' px)');
 ok(on.left<=off.left+2&&on.gave<=off.gave+1&&on.far<off.far+12,'halted in the wood its men come to their places as before ('+on.left+' off them, '+off.left+' before; '+on.gave+' gave up, '+off.gave+' before)');
 ok(on.ms/on.steps<off.ms/off.steps+1,'the trees cost under 1 ms a step for 61 men ('+(on.ms/on.steps-off.ms/off.steps).toFixed(3)+' ms)');
 // (a man standing on a tree's foot as the game loads, and the army not moving: out beside it)
 X.march=true;try{W=start();P.troops={hum_foot:8};delete P.army.march;const a=t.MarchArmy.of(P);a.ground=null;for(let i=0;i<5;i++)a.step(1/30);
  const men=a.units.filter(u=>u.type!=='hero').slice(0,4),at=men.map(u=>{WG.trunksNear(u.x,u.y,8,N);return[N[0],N[1]]});men.forEach((u,k)=>{u.x=at[k][0]+(k?.3:0);u.y=at[k][1];u.lx=u.x;u.ly=u.y});
  for(let i=0;i<3;i++)a.step(1/30);const d=men.map(u=>near(u.x,u.y));ok(d.every(v=>v>=r-.05),'four men of a halted army set on trees\' feet are out beside them in three steps ('+d.map(v=>v.toFixed(2)).join(', ')+' px)');
  for(let i=0;i<240;i++)a.step(1/30);ok(a.units.every(u=>near(u.x,u.y)>=r-.05),'and no man of it rests in a trunk');
  // (march off: the army walks through, the fights' half untouched)
  X.march=false;const u=men[0];u.x=at[0][0]+.3;u.y=at[0][1];u.lx=u.x;u.ly=u.y;a.step(1/30);ok(near(u.x,u.y)<r-.05,'the march\'s switch off: an army\'s men are not held (a fight\'s soldiers still are)')}finally{X.march=marched}

 // --- the 3D view's trees: each stands on the foot that blocks (its trunk where it
 // meets the ground: its roots run on under it, and the low heap of earth and the grass round it are ground to walk on) ---
 if(!window.THREE){const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)}
 {const scene=new THREE.Scene(),V={scene,tex:k=>new THREE.CanvasTexture(k),veiled:m=>m},F=new t.Trees3D(V),some=feet.slice(0,300),fr=c.fr||1;F.begin();for(const o of some)F.add(o.tree,o.x,o.y,0,(o.ay-2)/fr,1,false);F.end();
  const m4=new THREE.Matrix4(),v=new THREE.Vector3(),u=new THREE.Vector3(),want=new Set(some.map(o=>o.x+','+o.y));let n=0,offFoot=0,trunkOut=0,widest=0,crown=0;
  for(const g of F.groups.values()){const pos=g.mesh.geometry.attributes.position;for(let i=0;i<g.mesh.count;i++){g.mesh.getMatrixAt(i,m4);const e=m4.elements,x=e[12],y=e[14];n++;if(!want.has(x+','+y))offFoot++;let reach=0;
    const ix=g.mesh.geometry.index,at=k=>u.fromBufferAttribute(pos,ix?ix.getX(k):k).clone(),cnt=ix?ix.count:pos.count;
    for(let k=0;k<cnt;k+=3){const P=[at(k),at(k+1),at(k+2)];for(let q=0;q<3;q++){const a=P[q],b=P[(q+1)%3];if(a.y<-.01&&b.y>0||b.y<-.01&&a.y>0){v.copy(a).lerp(b,a.y/(a.y-b.y)).applyMatrix4(m4);const d=Math.hypot(v.x-x,v.z-y);widest=Math.max(widest,d);if(d>r)trunkOut++}}}
    for(let k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k).applyMatrix4(m4);reach=Math.max(reach,Math.hypot(v.x-x,v.z-y))}crown+=reach}}
  ok(n===some.length&&!offFoot,'the 3D view stands each tree on its foot, where it blocks ('+n+' trees)');
  ok(!trunkOut&&widest>.2,'its trunk at the ground is inside the room that blocks (the widest '+widest.toFixed(2)+' of '+r+' px)');
  ok(crown/n>2*r,'and its crown reaches well past it (some '+(crown/n).toFixed(1)+' px from the foot): the block is the trunk, not the tree');
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})}

 // --- a fight on the map in the wood ---
 const fight=on=>{W=start();X.on=on;try{t.PHYSICS.on=true;P.troops={hum_foot:8,hum_bow:4,hum_knight:3};t.frame();paint(W.x-200,W.y-200,W.x+300,W.y+200);
   const e=t.asParty({kind:'bandits',troops:['militia','militia','militia','militia','archer','archer'],x:P.x+70,y:P.y,cool:0,n:6});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};
   t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B,A=b.world,o={frames:0,unitFrames:0,in:0,deep:0,least:9,flown:0,met:0};for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();t.setAuto(true,true);
   for(;o.frames<9000&&t.B===b;o.frames++){t.updateBattle(1/30);if(t.B!==b)break;
    for(const u of b.units){if(u.hp<=0||u.s.big||u.aloft)continue;o.unitFrames++;const free=u.byTree&&u.byTree.free;if(free)o.flown++;if(u.byTree)o.met++;const p=A.world(u),d=near(p.x,p.y);if(!free&&o.frames>1){if(d<r-.05)o.in++;if(d<r/2)o.deep++;o.least=Math.min(o.least,d)}}}
   o.over=t.B===null;o.kills=b.kills;o.res=b.stalemate?'disengaged':b.win?'victory':'defeat';o.scale=A.scale;return o}finally{X.on=true}};
 const told=o=>o.frames+' frames, '+o.res+', '+o.kills+' kills; in a trunk\'s room '+o.in+' of '+o.unitFrames+' soldier-frames ('+(100*o.in/o.unitFrames).toFixed(1)+'%; within half of it '+o.deep+'; nearest '+o.least.toFixed(2)+' px), let through '+o.flown;
 const f0=fight(false),f1=fight(true);info('the fight before (trunks off): '+told(f0));info('the fight now: '+told(f1)+'; a trunk\'s room there '+(r*f1.scale)+' field px, a battlefield\'s own tree '+(6+t.OBSTACLE.pad));
 ok(f0.in>0&&f0.deep>0,'before, a fight in the wood went through the trunks ('+(100*f0.in/f0.unitFrames).toFixed(1)+'% of its soldier-frames in one)');
 ok(f1.in<=f1.unitFrames/500&&f1.deep===0,'now its soldiers keep out of them ('+f1.in+' soldier-frames of '+f1.unitFrames+' in one, pushed there by the fight; none within half its room)');
 ok(f1.over&&f1.kills>0&&f1.met>0,'and the fight among the trees is fought to its end ('+f1.res+', '+f1.kills+' kills)');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
