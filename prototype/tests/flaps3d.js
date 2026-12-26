'use strict';
// Ways in in the 3D view (the owner, 2026-12-26: "Can you then recheck the tent entrances and etc? Currently it's a flat black color.
// Can we make some kind of real entrance and dark shadow inside tent?"): Flap3D (gfx/flaps3d.js) cuts a tent's painted door open, a
// way in behind it that darkens with its depth, its floor lit from the door, its two flaps drawn back; a bandits' dugout's mouth
// (gfx/sites3d.js Site3D#adit) is a dug passage. The light along a way in: a face's gloom (gfx/build3d.js Build3D.relief), its lee
// (buildings3d.js facesMesh).
Kit.suite(({ok,info})=>{
  const t=T,K=t.FLAP3D,F3=t.Flap3D,lv=t.PX.campLv('#d8ccb0','#b03a2a',0),k=2,e=1e-6,id=z=>z;
  if(!window.THREE){const x=new XMLHttpRequest();x.open('GET',t.WORLD3D.lib,false);x.send();(0,eval)(x.responseText)}
  const T3=window.THREE,view={tex:im=>new T3.CanvasTexture(im),veiled:m=>m};
  const model=o=>t.PX.buildingModel(Object.assign({seed:1,env:'grass',detail:k},o)),live=m=>m.px.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
  const tent=type=>model({type:'camp_'+type,seed:0,env:'temperate',lv});
  // (a model's faces as its door finds them: its parts built, its cloth hung)
  const hung=m=>t.Cloth3D.faces(m,t.Build3D.faces(m,live(m),id)),zs=L=>L.flatMap(f=>f.P.map(p=>p[2]));
  const mesh=(m,detail)=>{const M=t.modelMesh(view,m,0,0,m.cell,undefined,detail);M.position.set(0,0,0);M.updateMatrixWorld(true);return M};
  // (how far south a ray from the south meets the mesh, at x and height h)
  const hit=(M,x,h)=>new T3.Raycaster(new T3.Vector3(x,h,60),new T3.Vector3(0,0,-1)).intersectObject(M)[0]?.point.z;

  // every tent with a door of cloth
  const doors={};
  for(const type of ['ridge','bell','tepee','pavilion','pup','marquee','porch','hut']){
    const m=tent(type),In=hung(m),Out=F3.faces(m,In,id),made=Out.filter(f=>!In.includes(f)&&f.tall);
    const back=made.filter(f=>f.mat===K.back),G=made.filter(f=>f.gloom),floor=G.filter(f=>f.lee),side=G.filter(f=>!f.lee),flap=made.filter(f=>f.cloth===1&&f.P.length===3);
    const top=Math.max(...zs(back)),n=flap.length/2;doors[type]={top,n};
    ok(In.some(F3.painted)&&!Out.some(F3.painted),type+': its door\'s dark paint is gone from its cloth');
    ok(back.length>0&&Math.min(...zs(back))<1&&top>=K.min*k-e&&top<=K.tall*k+e,type+': a dark back stands behind the opening, from the ground to '+top.toFixed(1)+' (a stooping man\'s height at most)');
    ok(side.length>=2*n&&side.every(f=>f.gloom[0]>f.gloom[1]&&f.gloom[1]<.2),type+': the way in has '+side.length+' sides, each darker the deeper');
    ok(floor.length>=n&&floor.every(f=>f.mat===K.floor&&Math.abs(Math.hypot(...f.lee)-1)<1e-6&&f.lee[1]>.9&&zs([f]).every(z=>z>0&&z<1)),type+': its floor is earth, just over the land, lit from the door');
    ok(n>=1&&n===Math.round(n)&&flap.every(f=>f.mat===flap[0].mat),type+': '+n+' door'+(n>1?'s':'')+', two flaps drawn back at each');
    ok(made.every(f=>f.P.every(p=>p.every(isFinite))),type+': every new face is finite');
    ok(In.filter(F3.slope).every(f=>Out.includes(f)),type+': no slope of its roof is cut')
  }
  // (the owner, 2026-12-26, of a marquee's doors slit up through its roof over walls knee high: "This is not realistic portion and
  // entrance right?": its walls a man high, engine/build-camp.js, its doors in them, under its eave)
  {const m=tent('marquee'),eave=Math.max(...zs(live(m).filter(f=>f.part==='t'&&f.cls==='wall'&&f.P.length===4)));
   ok(doors.marquee.n===2&&eave>=7.5*k-e,'a marquee has its two doors, in walls a man high ('+eave/k+' px)');
   ok(doors.marquee.top<=eave-K.lid.under*k+e&&doors.marquee.top>=6*k,'its doors stop under its eave ('+doors.marquee.top.toFixed(1)+' of '+eave+'), a man\'s height')}
  // (the owner, the same day, of a bell tent's door under half a man high: "check these as well whehther they are realistic enough
  // to have doors or height like this": every tent a man walks into has a door of a man's height; a pup tent and a hide hut are crawled into; a yurt keeps
  // its wooden door, "It's ok if it's have in realife")
  {const low=['ridge','bell','tepee','pavilion','marquee'].filter(t=>doors[t].top<6*k);ok(!low.length,'a walk-in tent\'s door is a man\'s height (6 px and more)'+(low.length?': '+low.map(t=>t+' '+doors[t].top/k).join(', '):''))}
  ok(doors.porch.top<doors.ridge.top-2,'under a porch the door stops short of it ('+doors.porch.top.toFixed(1)+' against a ridge tent\'s '+doors.ridge.top.toFixed(1)+')');
  ok(doors.hut.top<=17*K.cone+e&&doors.hut.top<doors.tepee.top,'a low hut\'s door keeps under '+K.cone+' of its point ('+doors.hut.top.toFixed(1)+')');

  // the mesh: the door is a hole, the way in set back behind it
  {const M=mesh(tent('ridge')),wall=hit(M,6,2),deep=[-2,0,2].map(x=>hit(M,x,2));
   ok(Number.isFinite(wall)&&deep.every(z=>Number.isFinite(z)&&z<wall-4),'a ridge tent\'s door is open: a ray meets its back '+(wall-Math.max(...deep)).toFixed(1)+' px behind its front cloth');
   ok(Object.values(M.geometry.attributes).every(a=>a.array.every(Number.isFinite)),'its mesh is finite');
   t.dropMesh(M)}

  // left alone: no door of cloth, or switched off
  {const m=model({culture:'vale',type:'cottage'}),In=hung(m);ok(F3.faces(m,In,id)===In,'a cottage (no door of cloth) is left as it was');
   const T0=tent('ridge'),F0=hung(T0);K.on=false;try{ok(F3.faces(T0,F0,id)===F0,'off (FLAP3D.on), a tent is left as it was')}finally{K.on=true}
   const yurt=tent('yurt'),Fy=hung(yurt);ok(F3.faces(yurt,Fy,id)===Fy,'a yurt\'s wooden door stays a door')}

  // the bandits' dugout: a dug passage, not a dark panel at its mouth
  {const A=t.Site3D.adit;
   for(const env of ['grass','desert','frost']){
     const m=model({type:'lairhole',env,snow:env==='frost'?1:0}),O=t.Site3D.faces(m,live(m)),G=O.filter(f=>f.gloom),floor=G.filter(f=>f.lee),dark=O.filter(f=>f.portal&&f.mat==='dark');
     const ys=G.flatMap(f=>f.P.map(p=>p[1]/t.PX.MODEL_CAMERA.depth)),deep=Math.max(...ys)-Math.min(...ys);
     ok(G.length===4&&floor.length===1&&floor[0].lee[1]===1&&Math.abs(deep-A.deep)<e,env+' dugout: two sides, a roof and a floor run '+deep.toFixed(0)+' back, the floor lit from the mouth');
     ok(dark.length===1&&dark[0].P.every(p=>p[1]/t.PX.MODEL_CAMERA.depth<Math.min(...ys)+.1),env+' dugout: the only dark is at the passage\'s end');
     const M=mesh(m,t.Site3D),post=hit(M,9,3),end=[-4,0,4].map(x=>hit(M,x,3));
     ok(Number.isFinite(post)&&end.every(z=>Number.isFinite(z)&&z<post-A.deep),env+' dugout: a ray down its mouth runs '+(post-Math.max(...end)).toFixed(1)+' px in before it meets anything');
     t.dropMesh(M)
   }}

  // the light along a way in: gloom darkens a face's texels along it, lee turns a floor's light to its way out
  {const P=[[0,0,0],[8,0,0],[8,0,4],[0,0,4]],face=o=>Object.assign({P,O:[0,0,0],eu:[1,0,0],ev:[0,0,1],su:1,n:[0,1,0],mat:'soil',tall:true,fine:true},o);
   const col=()=>[200,200,200,255],at=p=>[p[0],p[2],p[1]];
   const plain=t.facesMesh([face({})],col,at,t.Build3D.relief),dim=t.facesMesh([face({gloom:[1,.2]})],col,at,t.Build3D.relief);
   const px=(R,i)=>R.sheet.getContext('2d').getImageData(1+i,2,1,1).data[0],a=px(dim,0),b=px(dim,7),p0=px(plain,0),p7=px(plain,7);
   ok(a>b*2&&b>0&&Math.abs(p0-p7)<40,'gloom [1, .2] darkens a face along its texels ('+a+' at its mouth, '+b+' at its back; '+p0+' and '+p7+' without)');
   const F=[[0,0,0],[8,0,0],[8,6,0],[0,6,0]],flat=o=>Object.assign({P:F,O:[0,0,0],eu:[1,0,0],ev:[0,1,0],su:1,n:[0,0,1],mat:'soil',tall:true,fine:true},o);
   const N=R=>[...R.geo.attributes.normal.array.slice(0,3)].map(v=>+v.toFixed(3)),up=N(t.facesMesh([flat({})],col,at)),lee=N(t.facesMesh([flat({lee:[0,1]})],col,at));
   ok(Math.abs(up[1])===1&&lee[1]===0&&Math.abs(lee[2])===1,'a floor under cover takes its light from its way out, not from the sky (its normal '+JSON.stringify(up)+' to '+JSON.stringify(lee)+')')}
});
