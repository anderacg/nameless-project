'use strict';
// The game in 3D alone (the owner, 2027-01-01: "Can we completely pause 2d support from now on and focus in 3d?", "Make sure anything
// in mini map or worlds gameplay dont use 2d sprites or units display. But can use ui icons for units"): the 3D view on for everyone;
// while it loads or is lost a dark screen that says so, never the flat map; no one a flat picture for want of his model; a cave's
// things, arrows and men walking in to a fight models.
Kit.suite(({ok,info})=>{
  const t=T,W=t.World3D,Q=t.WORLD3D;
  if(!window.THREE){const x=new XMLHttpRequest();x.open('GET',Q.lib,false);x.send();(0,eval)(x.responseText)}
  const T3=window.THREE;
  // ---- on for everyone, no switch for it; a suite's page and ?view=2d (to work on it later) keep the flat one
  {const keys=t.SETTINGS_SECTIONS.flatMap(s=>s.keys);ok(!keys.includes('view3d')&&!t.PREFS.view3d,'no setting turns it off');
   const re=/^  on:(typeof location.*),\r?$/m;let on=null;const x=new XMLHttpRequest();x.open('GET','js/gfx/view3d.js',false);x.send();const m=re.exec(x.responseText);
   if(m)on=q=>new Function('location','return '+m[1])({search:q});
   ok(!!on&&on('')&&on('?x=1')&&on('?view=3d')&&on('?view=3d&test=a')&&!on('?view=2d')&&!on('?test=a'),'on however the page is opened, but for ?view=2d and a suite\'s')}
  // ---- while it is on its way, or lost: a dark screen, its words after a moment; else nothing in its way
  {const on=Q.on,st=W.state,at=W.heldAt,c0=t.ctx0,cv=document.createElement('canvas'),text=[],retry=W.retry;cv.width=cv.height=60;const g=cv.getContext('2d'),ft=g.fillText;g.fillText=(s,...a)=>{text.push(s);ft.call(g,s,...a)};
   g.fillStyle='#fff';g.fillRect(0,0,60,60);window.__o3d=g;window.eval('ctx=window.__o3d');W.retry=()=>{};
   try{const S=s=>{W.state=s;return[W.coming(),W.plainMap]};Q.on=true;const r={};for(const s of ['wait','loading','lost','ready','off','idle'])r[s]=S(s);
    ok(['wait','loading','lost'].every(s=>r[s][0]&&!r[s][1])&&!r.ready[0]&&!r.ready[1]&&!r.off[0]&&r.off[1]&&r.idle[1],'the flat map only where there is no 3D view at all (no WebGL, or it is off)');
    W.state='loading';W.heldAt=0;const held=W.holds(),n0=text.length,px=g.getImageData(5,5,1,1).data[0];W.heldAt=performance.now()-Q.hold.after-50;W.holds();
    ok(held===true&&n0===0&&px<60&&text.join()===Q.hold.say,'held: dark at once, “'+text.join()+'” once it has taken '+Q.hold.after+' ms');
    W.state='ready';ok(W.holds()===false&&W.heldAt===0,'up: nothing held');Q.on=false;W.state='wait';ok(W.holds()===false&&W.plainMap,'off: the flat map as ever')
   }finally{Q.on=on;W.state=st;W.heldAt=at;W.retry=retry;window.__o3d=c0;window.eval('ctx=window.__o3d');delete window.__o3d}}
  // ---- missiles: a model for each kind anything shoots, turned to its flight, as high as it flies; stuck where it fell
  {const M=t.MISSILE3D,kinds=new Set(Object.keys(t.PEOPLE_LOOK).map(k=>t.missileOf({by:{type:k}})));kinds.add(t.missileOf({web:true}));
   ok([...kinds].every(k=>M[k]),'every kind shot has its model ('+[...kinds].join(', ')+')');
   const scene=new T3.Scene(),S=new t.Missiles3D({scene,veiled:m=>m}),at=(x,y)=>[x,5,y,2],k=t.worldEffectScale(),m4=new T3.Matrix4(),p=new T3.Vector3(),q=new T3.Quaternion(),s=new T3.Vector3(),read=(n,i)=>{S.by[n].mesh.getMatrixAt(i,m4);m4.decompose(p,q,s);return{p:p.clone(),d:new T3.Vector3(1,0,0).applyQuaternion(q),s:s.x}};
   const by={type:'archer'},high={arc:true,x:10,y:20,z:30,vx:3,vy:0,vz:3,t:0,by},flat={arc:false,x:40,y:50,z:0,vx:0,vy:4,vz:0,t:0,by},bolt={magic:true,x:0,y:0,vx:1,vy:0,by};
   S.sync({arrows:[high,flat,bolt],parts:[{stuck:1,x:70,y:80,life:2},{x:1,y:1,life:1}]},at);const a=read('arrow',0),b=read('arrow',1),c=read('arrow',2),sh=read('shade',0);
   ok(S.by.arrow.mesh.count===3&&S.by.shade.mesh.count===2,'two in flight and one stuck drawn, a magic bolt left its glow; a shadow under each in flight');
   ok(a.d.x>.69&&a.d.y>.69&&Math.abs(a.p.y-(5+t.Missiles3D.up(high,k)*2))<1e-3&&a.p.x===10&&a.p.z===20&&Math.abs(a.s-2*k)<1e-5,'one shot high: its point up its way, over the spot it flies over, at its men\'s size');
   ok(b.d.z>.999&&b.p.y>5&&b.p.z>50,'one shot flat: along the ground, at its height');ok(c.d.y<-.7&&c.p.y>5&&c.p.y<5+6*k*2,'one spent: head down in the ground');
   ok(Math.abs(sh.p.y-5)<1&&sh.p.x===10,'its shadow on the ground');
   const many=Array.from({length:40},(_,i)=>({...high,x:i}));S.sync({arrows:many,parts:[]},at);ok(S.by.arrow.mesh.count===40&&S.by.arrow.mesh.visible&&scene.children.length===2,'forty: more room made, one batch a kind still');
   S.sync({arrows:[],parts:[]},at);ok(!S.by.arrow.mesh.visible&&!S.by.shade.mesh.visible,'none: put away');S.sync(null,at);S.hide()}
  // ---- a cave's, a hideout's and a den's things: a model for each that stands, with faces of its own
  {const IA=t.InteriorArt,lacks=new Set(),kinds=new Map();let n=0;
   for(const style of ['cave','cellar','hideout','den'])for(const seed of [3,11,29]){const L=t.InteriorLayout.make(style,seed,t.BW,40,t.BH-40),A=new IA(L,true);let it=A.paintSteps();while(!it.next().done);
     for(const o of A.stood)if(A.chests.some(c=>c.under===o.under))continue;else if(!o.m)lacks.add(style);else{n++;if(!t.Cave3D[o.m.k])lacks.add(o.m.k);else if(!kinds.has(o.m.k)){const P=new t.PropBatch3D();t.Cave3D.add(P,{x:o.x,y:o.y,up:0,...o.m});kinds.set(o.m.k,P.idx.length/3)}}}
   ok(n>20&&!lacks.size&&[...kinds.values()].every(f=>f>3),n+' things in 12 of them, each a model: '+[...kinds].map(([k,f])=>k+' '+f).join(', ')+(lacks.size?' (BAD: '+[...lacks]+')':''))}
  // ---- no one a flat picture for want of a body: past the frame's share another of his people stands in; with none, his own is made
  {const V={scene:new T3.Scene(),cam:new T3.OrthographicCamera(-100,100,100,-100,1,4000),cv:{height:400},r:{capabilities:{vertexTextures:true}},rise:.8,flip:{value:1},veiled:m=>m},M=new t.Units3D(V,V.scene,null,()=>0,V.cam),U=M.store,u=Q.units,kept={...u};
   const look=type=>{const w={type,team:1,v:0,id:3};return t.unitLook(w)};
   try{u.make=0;U.made=0;U.clock=10;const A=look('archer'),B=look('bandit');const a=U.body(A,0),b=U.body(B,0);ok(!!a&&!!b,'the frame\'s share spent: a body all the same');
    ok(!('cards' in u),'and no count of men past which the rest are cards')}
   catch(e){ok(false,'bodies: '+e.message+' '+(e.stack||'').split('\n')[1])}finally{Object.assign(u,kept)}}
  // ---- a fight on the map: the men still walking in to it are its figures in 3D, not marching pictures laid over it
  {const live=W.live,OT=t.OutpostTower,od=OT.draw,w=Object.create(t.WorldBattleArea.prototype);let flat=0;Object.assign(w,{works:null,arrivals:[{mini:{x:0,y:0},army:{owner:t.P}}]});
   Object.defineProperty(w.arrivals,Symbol.iterator,{value:function*(){flat++}});w.drawArrivals=()=>{};OT.draw=()=>{};W.live=()=>true;try{w.draw();ok(flat===0,'in 3D the flat pass leaves them out')}catch(e){ok(false,'arrivals: '+e.message)}finally{W.live=live;OT.draw=od}}
  // ---- and the marching pictures: in 3D only the one he is measured by
  {const on=Q.on,st=W.state,u={type:'archer',id:1},A={units:[u]},poses=new Set(),ms=window.marchSprite,had=t.MARCH_ARMIES.get(t.P);window.marchSprite=(a,b,p)=>{poses.add(p)};t.MARCH_ARMIES.set(t.P,A);
   try{Q.on=true;W.state='ready';t.marchWarm(50);const in3=[...poses].join();poses.clear();Q.on=false;t.marchWarm(50);ok(in3==='0'&&poses.size===t.MARCH_WARM.poses.length,'in 3D the standing one alone is made ahead ('+in3+'); in 2D every step\'s')}
   finally{window.marchSprite=ms;had?t.MARCH_ARMIES.set(t.P,had):t.MARCH_ARMIES.delete(t.P);Q.on=on;W.state=st}}
});
