'use strict';
// A building's real parts, textures and light in the 3D view (the owner, 2026-12-23: "Can you redesign the 3d building to have a
// proper structures and portions. As well as textures and shaders?"): Build3D (gfx/build3d.js) sets doors and windows back into
// their walls, stands a house on a plinth, caps its ridge and its chimney; its sheet's relief and shade; its light (glass, rain,
// snow); one scale for a building's height (WORLD3D.tall).
Kit.suite(({ok,info})=>{
  const t=T,K=t.BUILD3D,id=z=>z,D=t.PX.MODEL_CAMERA.depth,flat=p=>[p[0],p[1]/D,p[2]];
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const made=(culture,type,seed=1)=>{try{return t.PX.buildingModel({culture,type,seed,env:'grass',detail:2})}catch(e){return null}},
    faces=m=>m.px.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3).map(t.sideFace),laid=m=>t.Build3D.faces(m,t.Yard3D.faces(m,faces(m),id),id),
    ext=(L,k)=>{const v=L.flatMap(f=>f.P.map(p=>flat(p)[k]));return[Math.min(...v),Math.max(...v)]},
    area=P=>{let a=0;for(let i=1;i<P.length-1;i++){const u=[0,1,2].map(k=>P[i][k]-P[0][k]),v=[0,1,2].map(k=>P[i+1][k]-P[0][k]);a+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return a};
  // ---- one scale: a door, a window and a stone keep their shape; a door still over a man's head
  {const W=t.WORLD3D.tall,man=16.4*t.WORLD_BATTLE.sprite/t.WORLD_BATTLE.scale;
   ok(W.low===W.high&&Math.abs(t.tallOf(9)/9-t.tallOf(24)/24)<1e-9&&t.tallOf(9)>man&&t.tallOf(9)<man*1.5,'a building stands at one scale ('+W.low+'): a 9 px door '+t.tallOf(9).toFixed(1)+' beside a man of '+man.toFixed(1))}
  // ---- every people's houses: openings set back, nothing lost, all within the house's own ground
  {const bad=[],n={models:0,holes:0,doors:0,plinths:0,ridges:0,walls:0};
   for(const culture of ['vale','karn','sylvan','ashgor','league'])for(const type of ['cottage','townhouse','tavern','smithy','granary','chapel','warehouse'])for(const seed of [1,2]){
     const m=made(culture,type,seed);if(!m)continue;n.models++;const F=t.Yard3D.faces(m,faces(m),id),R=laid(m),who=culture+' '+type+' '+seed;
     if(R.some(f=>f.P.some(p=>p.some(v=>!isFinite(v)))))bad.push(who+' no number');
     // (its walls' glass and doors: as many texels of them painted as before)
     // (a hung door's leaves are its one opening's, between its jambs: gfx/build3d.js hang; the hollow behind it no part of its wall)
     const parts=new Map();for(const f of R)if(f.hb!=null&&!/\.pane$/.test(f.name||'')){const g=parts.get(f.open);if(g)g.size+=area(f.P);else parts.set(f.open,{...f,size:area(f.P)})}const back=[...parts.values()];n.holes+=back.length;n.doors+=back.filter(f=>K.open.door.test(f.open.d.kind)).length;
     for(const f of back){const d=f.open.d,h=t.Build3D.hole(d),H=h&&(f.open.made||h),whole=H&&(H.u1-H.u0)*(H.v1-H.v0)/f.su;if(f.hung&&f.size<whole+.6&&f.size>whole*.6)f.size=whole;if(!H||Math.abs(f.size-(H.u1-H.u0)*(H.v1-H.v0)/f.su)>.6)bad.push(who+' '+d.kind+' not its own size')}
     // (a wall cut round them is as large as it was less its openings)
     // (not a forge's wall: its hearth is a hollow with a table and a hood, gfx/build3d.js hearth: tests/scale3d.js)
     const forged=f=>(f.dec||[]).some(d=>K.hearth.kinds.test(d.kind)),by=L=>{const o=new Map();for(const f of L)if(t.Build3D.plain(f)&&!t.Build3D.chimney(f)&&f.hb==null&&!forged(f))o.set(f.name+'|'+f.O.join(),(o.get(f.name+'|'+f.O.join())||0)+area(f.P));return o},a=by(F),b=by(R);
     for(const [k,v] of a){const cut=back.filter(f=>f.name===k.split('|')[0]).reduce((s,f)=>s+f.size,0);n.walls++;if(Math.abs((b.get(k)||0)+cut-v)>.5&&Math.abs((b.get(k)||0)-v)>.5)bad.push(who+' wall '+k.split('|')[0]+' '+v.toFixed(1)+' to '+(b.get(k)||0).toFixed(1)+' and '+cut.toFixed(1))}
     n.plinths+=R.filter(f=>f.tall&&f.mat==='stone').length?1:0;n.ridges+=R.filter(f=>f.tall&&f.cls==='wall').length?1:0;
     // (what is added stands close to the house: a step, a sill, a plinth, a ridge)
     for(const k of [0,1,2]){const x=ext(F,k),y=ext(R,k),far=k===2?K.ridge.w+K.ridge.up+K.chimney.cap:K.step.out+K.step.past+K.plinth.out;
       if(y[0]<x[0]-far*2-.01||y[1]>x[1]+far*2+.01)bad.push(who+' axis '+k+' '+[x,y].flat().map(v=>v.toFixed(1)))}
   }
   info(JSON.stringify(n));
   ok(n.models>=20&&n.holes>n.models&&n.doors>=n.models/2&&!bad.length,n.holes+' doors and windows of '+n.models+' houses set back at their own size, their walls whole round them ('+bad.slice(0,4).join('; ')+')');
   ok(n.plinths>=n.models/3&&n.ridges>=n.models/2,'houses on a plinth ('+n.plinths+') and with real parts ('+n.ridges+') of '+n.models)}
  // ---- a plain house: its door set back by its depth, a step before it, a sill under its window, a lintel, its plinth broken at the door
  {const m=t.PX.model({cell:64,seed:3,yaw:0,env:'grass',detail:2,parts:[{k:'box',name:'h',u:[-16,16],v:[-10,10],z:[0,24],wall:'stone',dw:0},{k:'roof',on:'h',form:'gable',axis:'u',rise:10,mat:'tile',o:1,ov:1},{k:'chimney',at:[8,0],w:6,z:[24,40],mat:'stone'}],
       decals:[{wall:'h.S',kind:'DoorValeK',at:.3,z:0},{wall:'h.S',kind:'WinValeS',at:.75,z:8}]}),F=faces(m),R=laid(m),S=F.find(f=>f.name==='h.S'),y0=flat(S.P[0])[1],
     back=R.filter(f=>f.hb!=null),door=back.find(f=>/Door/.test(f.open.d.kind)),deep=back.map(f=>y0-flat(f.P[0])[1]),tall=R.filter(f=>f.tall),front=tall.filter(f=>f.P.every(p=>flat(p)[1]>y0-.01)&&f.P.some(p=>flat(p)[1]>y0+.05)),
     step=front.filter(f=>f.mat==='stone'&&Math.max(...f.P.map(p=>p[2]))<=Math.min(...door.P.map(p=>p[2]))+K.step.h*2+.01&&ext([f],1)[1]>y0+K.step.out*2-.05),
     plinth=front.filter(f=>f.mat==='stone'&&Math.abs(ext([f],1)[1]-y0-K.plinth.out*2)<.02&&Math.abs(Math.max(...f.P.map(p=>p[2]))-K.plinth.h*2)<.02),
     dx=ext([door],0),gap=plinth.every(f=>{const x=ext([f],0);return x[1]<=dx[0]+.01||x[0]>=dx[1]-.01});
   ok(back.length===2&&deep.every(d=>Math.abs(d-K.open.deep*2)<.02),'a door and a window set '+K.open.deep+' px back into their wall ('+deep.map(d=>(d/2).toFixed(2))+')');
   ok(step.length>0&&plinth.length>=2&&gap,'a step before the door, the plinth either side of it ('+plinth.length+' faces), none across it');
   // ---- its door as it is made (the owner, 2026-12-28: "Can you make the door frame more realistic? Currently it's only black border. Also avoid using one-colored things like this")
   {const [x0,x1]=dx,[z0,z1]=ext([door],2),near=tall.filter(f=>{const e=ext([f],0),z=ext([f],2);return e[1]>x0-6&&e[0]<x1+6&&z[0]>=z0-.01}),mats=k=>near.filter(f=>f.mat===k),
      board=mats('valeBlue'),stone=mats('stone').filter(f=>ext([f],2)[0]<z1&&ext([f],1)[1]>y0+.3),above=mats('stone').filter(f=>ext([f],2)[1]>z1+.5),paint=back.concat(R.filter(f=>f.name==='h.S')).flatMap(f=>f.dec||[]).filter(d=>/Door/.test(d.kind)&&t.Build3D.hole(d).made),
      wide=stone.map(f=>ext([f],0)[0]).filter(x=>x<x0);
     ok(door.open.made&&door.mat==='timber'&&!door.dec.length&&board.length>=3&&mats('iron').length>=2&&mats('gold').length===1,'its leaf of '+board.length+' boards, strapped with iron, a ring on it: not the painted one');
     ok(stone.length>=8&&new Set(wide.map(x=>x.toFixed(1))).size>=2&&above.length>=K.door.head.n,'in a surround of long and short blocks standing out of the wall, under an arch of '+K.door.head.n+' stones');
     const cut=R.filter(f=>f.name==='h.S'&&f.hb==null).every(f=>{const e=ext([f],0),z=ext([f],2);return e[1]<=x0+.01||e[0]>=x1-.01||z[0]>=z1-.01||z[1]<=z0+.01});// (what is left of it under the door: behind its step)
     ok(cut&&paint.length>0,'its painted frame cut out of the wall with it');
     const wood=t.PX.model({cell:64,seed:3,yaw:0,env:'grass',detail:2,parts:[{k:'box',name:'h',u:[-16,16],v:[-10,10],z:[0,24],wall:'plank',dw:0}],decals:[{wall:'h.S',kind:'Barn',at:.5,z:0}]}),W=laid(wood).filter(f=>f.tall);
     ok(W.filter(f=>f.mat==='plank'&&ext([f],1)[1]>y0+.3).length>=6&&!W.some(f=>f.mat==='stone'&&ext([f],2)[0]>K.plinth.h*2+.1),'a barn\'s door in a frame of two posts and a beam');
     // (no small part of one flat colour: its texels finer and its grain in them)
     const {sheet,geo}=t.facesMesh(R,(f,u,v)=>t.PX.faceTexel(m,f,u,v),p=>p,t.Build3D.relief),D=sheet.getContext('2d').getImageData(0,0,sheet.width,sheet.height).data,uv=geo.attributes.uv;let first=0,flat1=[];
     for(const f of R){const n=f.P.length,us=[],vs=[];for(let i=first;i<first+n;i++){us.push(uv.getX(i)*sheet.width);vs.push((1-uv.getY(i))*sheet.height)}first+=n;
       if(!f.tall||f.mat==='gold'||Math.min(f.fw,f.fh)<.6)continue;const c=new Set();for(let y=Math.floor(Math.min(...vs));y<Math.max(...vs);y++)for(let x=Math.floor(Math.min(...us));x<Math.max(...us);x++){const o=(y*sheet.width+x)*4;c.add(D[o]+','+D[o+1]+','+D[o+2])}
       if(c.size<2)flat1.push(f.mat+' '+f.fw.toFixed(1)+'x'+f.fh.toFixed(1))}
     ok(!flat1.length,'no made part is one flat colour ('+flat1.slice(0,4)+')');
     // (its small parts last in its index and left out as the view draws away: gfx/detail3d.js)
     const L=geo.userData.lod,all=t.Detail3D.upTo(L,0),some=t.Detail3D.upTo(L,.8),few=t.Detail3D.upTo(L,3);
     ok(all===geo.index.count&&some<all&&few<some&&few>0&&[...L.sizes].every((s,i,a)=>!i||s<=a[i-1]),'the largest faces first in its index: '+all/3+' triangles near, '+some/3+' and '+few/3+' from farther off');
     const mesh={},cam={isOrthographicCamera:true,left:-100,right:100,zoom:1},r={getCurrentViewport:v=>v.set(0,0,600,400)};t.Detail3D.keep(mesh);
     mesh.isInstancedMesh=true;mesh.onBeforeRender(r,null,cam,geo);const near3=geo.drawRange.count;cam.left=-800;cam.right=800;mesh.onBeforeRender(r,null,cam,geo);const far3=geo.drawRange.count;
     t.DETAIL3D.on=false;try{mesh.onBeforeRender(r,null,cam,geo)}finally{t.DETAIL3D.on=true}
     ok(near3>far3&&far3>0&&geo.drawRange.count===Infinity,'drawn whole near, its small parts left out when they would be less than a px ('+near3/3+' to '+far3/3+'); all of it when switched off')}
   // (a canvas tent's wall: no plinth)
   const tent=t.PX.model({cell:64,seed:3,yaw:0,env:'grass',detail:2,parts:[{k:'box',name:'h',u:[-16,16],v:[-10,10],z:[0,24],wall:'canvas',dw:0}]}),TR=laid(tent);
   ok(!TR.some(f=>f.tall),'a tent\'s walls have none');
   // (its chimney: slimmer about its own middle, capped; its ridge along the roof's top)
   const ch=L=>L.filter(f=>t.Build3D.chimney(f)),a=ext(ch(F),0),b=ext(ch(R),0),top=Math.max(...F.filter(f=>f.cls==='roof').flatMap(f=>f.P.map(p=>p[2]))),
     ridge=tall.filter(f=>f.mat==='tile'&&f.P.every(p=>Math.abs(p[2]-top)<K.ridge.w*2+K.ridge.up*2+.01)),rx=ext(ridge,0);
   ok(Math.abs((b[1]-b[0])/(a[1]-a[0])-K.chimney.slim)<.02&&Math.abs((a[0]+a[1])-(b[0]+b[1]))<.02&&tall.some(f=>f.mat==='stone'&&Math.min(...f.P.map(p=>p[2]))>36),'its chimney '+K.chimney.slim+' as wide about its own middle, with a cap');
   ok(ridge.length>=4&&rx[1]-rx[0]>28,'its ridge capped along the roof\'s top ('+(rx[1]-rx[0]).toFixed(0)+' px)');
   // ---- its windows still light at night: the sheet's window texels as before
   const count=on=>{K.on=on;try{const {wins,wm}=t.facesMesh(on?laid(m):t.Yard3D.faces(m,faces(m),id),(f,u,v)=>t.PX.faceTexel(m,f,u,v),p=>p,on?t.Build3D.relief:null);return wm?wins.length:0}finally{K.on=true}},w0=count(false),w1=count(true);
   ok(w0>0&&w1===w0,'its lit windows as many as before ('+w0+', '+w1+')')}
  // ---- its foundation: over a step in the ground its walls' feet go down to the lowest under them, its top stays; on level ground
  // the mesh as it was, and a slope steeper than its reach no further than that (buildings3d.js footDown; the owner, 2026-12-27:
  // "Make sure strucutres or buildings are not collapse")
  {const X=THREE,box=()=>{const g=new X.BoxGeometry(10,8,10);g.translate(0,4,0);const m=new X.Mesh(g);m.position.set(50,20,50);return m},ys=m=>{const p=m.geometry.attributes.position,o=[];for(let i=0;i<p.count;i++)o.push(p.getY(i));return[Math.min(...o),Math.max(...o)]},
     A=box(),B=box(),C=box(),D=box(),g=A.geometry,a=t.footDown(A,20,1,()=>20),b=t.footDown(B,20,1,x=>x<50?13:20),c=t.footDown(C,20,2,x=>x<50?13:20),d=t.footDown(D,20,1,()=>-200);
   ok(a===0&&A.geometry===g&&b===7&&ys(B).join()==='-7,8'&&c===7&&ys(C)[0]===-3.5&&d===t.WORLD3D.foot.most,'a building over a step in the ground stands on a foundation down to its foot ('+b+' px, its top where it was), on level ground as it is ('+a+'), never more than '+d+' px')}
  // ---- the sheet: a joint's edges lit and shaded, a wall's foot and eaves darker, glass left alone
  {const S=16,H=16,img=new Uint8ClampedArray(S*H*4),g=new Uint8Array(8*8),r={f:{mat:'stone',vb:[0,8],low:true,eave:1},w:8,h:8,ax:1,ay:1,v0:0,g},
     px=(i,j)=>img[((1+j)*S+1+i)*4],set=(i,j,v)=>{const o=((1+j)*S+1+i)*4;img[o]=img[o+1]=img[o+2]=v;img[o+3]=255};
   for(let j=-1;j<=8;j++)for(let i=-1;i<=8;i++)set(i,j,j===4?90:200);g[3*8+2]=1;g[5*8+2]=1;
   t.Build3D.relief([r],img,S,H);
   ok(px(5,3)>200&&px(5,5)<200&&px(5,4)<=90,'under a joint an edge lit ('+px(5,3)+'), over it one shaded ('+px(5,5)+')');
   ok(px(5,0)<px(5,2)&&px(5,7)<px(5,6)&&px(5,2)<=200,'a wall darker at its foot ('+px(5,0)+') and under its eaves ('+px(5,7)+')');
   ok(px(2,3)===200&&px(2,5)===200,'a window\'s glass as it was painted')}
  // ---- the light: one program, compiled; rain wets it and snow lies on it as the weather turns
  {const T=THREE,lam=()=>{const m=new T.MeshLambertMaterial({map:new T.DataTexture(new Uint8Array([200,200,200,255]),1,1),emissiveMap:new T.DataTexture(new Uint8Array([255,180,80,255]),1,1),side:T.DoubleSide});
       m.map.needsUpdate=m.emissiveMap.needsUpdate=true;
       m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vLampW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLampW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vLampW;\n'+s.fragmentShader};return m},
     a=t.Build3D.lit(lam(),0),b=t.Build3D.lit(lam(),1),s={uniforms:{},vertexShader:T.ShaderLib.lambert.vertexShader,fragmentShader:T.ShaderLib.lambert.fragmentShader};
   b.onBeforeCompile(s);
   ok(a.customProgramCacheKey()===b.customProgramCacheKey()&&s.uniforms.bLie.value===1&&s.uniforms.bWx===t.BUILD3D_U.bWx&&/bSn_/.test(s.fragmentShader)&&/bGl_/.test(s.fragmentShader)&&/vBn=/.test(s.vertexShader),'one program for every building, its snow its own, the weather shared');
   let failed=null;
   try{const gl=new T.WebGLRenderer();gl.setSize(32,32);gl.debug.onShaderError=(c,p,vs,fs)=>{failed=c.getShaderInfoLog(fs)||c.getShaderInfoLog(vs)||'not linked'};
     const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,-10,10),sun=new T.DirectionalLight(0xffffff,2);sun.position.set(1,2,1);scene.add(sun,new T.AmbientLight(0xffffff,1),new T.Mesh(new T.BoxGeometry(1,1,1),a));
     gl.render(scene,cam);gl.dispose();ok(!failed,'its shader compiles ('+(failed||'no error').slice(0,160)+')')}catch(e){info('no WebGL here: '+e.message)}
   const U=t.BUILD3D_U.bWx.value,kept=[U.x,U.y,t.Build3D.last],mix=k=>{const o=new Float64Array(t.WEATHER_KINDS.length);o[t.WEATHER_KINDS.indexOf(k)]=1;return o};
   try{U.set(0,0);t.Build3D.last=0;for(let i=1;i<=200;i++)t.Build3D.tick(i*500,mix('storm'));const wet=[U.x,U.y];
     for(let i=201;i<=400;i++)t.Build3D.tick(i*500,mix('blizzard'));const snow=[U.x,U.y];t.Build3D.tick(401*500,mix('clear'));
     ok(wet[0]>.9&&wet[1]<.01&&snow[1]>.9&&snow[0]<.1&&U.y<snow[1]&&U.y>.9,'a storm wets it ('+wet[0].toFixed(2)+'), a blizzard snows on it ('+snow[1].toFixed(2)+'), slowly gone in clear weather')}
   finally{U.set(kept[0],kept[1]);t.Build3D.last=kept[2]}}
});
