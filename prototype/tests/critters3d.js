'use strict';
/* the small life's models (gfx/critters3d.js): the hares, the squirrel, the lizard, the butterfly and the fish: their bodies and their
   clips, on the ground and not in it, their size their picture's, a leap out of the water and back, a model or a picture but never
   both, no shadow and no draw of Math.random, and off */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const Q=WORLD3D.units,kept={...Q},was=ctx,now=World3D.now,R0=Math.random;try{run(r)}catch(e){r.exc(e)}finally{Object.assign(Q,kept);ctx=was;World3D.now=now;Math.random=R0}r.out()};
  document.body.appendChild(s)
};
// (a rig's corners where a stance of it has them: [x, y, z] each)
function skin(r,clip,t){
  r.act(clip,t);r.hip.updateMatrixWorld(true);const v=new THREE.Vector3(),P=r.points,out=[];
  for(let i=0;i<P.length/3;i++){const b=r.bones[r.joints[i*4]],u=b.userData;v.set(P[i*3]-u.x,P[i*3+1]-u.y,P[i*3+2]-u.z).applyMatrix4(b.matrixWorld);out.push([v.x,v.y,v.z])}
  return out
}
function run(r){
  const T=THREE,Q=WORLD3D.units,scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200),gl=new T.WebGLRenderer();
  const V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,scene,null,()=>0,cam),S=M.store,C=M.critters,AT=UNIT_AT.size;
  const low=a=>a.reduce((m,p)=>Math.min(m,p[1]),1e9),span=(a,i)=>a.reduce((m,p)=>Math.max(m,p[i]),-1e9)-a.reduce((m,p)=>Math.min(m,p[i]),1e9),mean=(a,i)=>a.reduce((s,p)=>s+p[i],0)/a.length;
  const one=(k,o)=>({k,x:0,y:0,t:2,life:20,ph:1,dir:1,st:'sit',run:0,dd:14,v:30,hx:null,white:0,col:AMB_PAL.fly[0],...o});
  Q.on=Q.mounts=Q.beasts=Q.birds=Q.critters=true;Q.make=1e3;Q.cards=0;Q.plain=0;ctx={__tape:{units:M}};World3D.now={footX:0,footZ:0,up:0};M.begin(1);
  const all=[one('hare'),one('hare',{white:1}),one('squirrel'),one('lizard'),...AMB_PAL.fly.map(col=>one('fly',{col})),one('fish')],name=e=>e.k+(e.white?' white':'');

  // ---- every kind: its body, its clips, its size
  r.ok(['hare','squirrel','lizard','fly','fish'].every(k=>CRITTERS3D[k]&&AMB_KINDS.includes(k))&&Object.keys(AMB_LOOK.ground).every(k=>BIRDS3D[k]||CRITTERS3D[k]),'every small creature of the ambient life has its model, on the ground, in the water');
  const bad=[],sunk=[],size=[];
  for(const e of all){
    const L=Critters3D.look(e),b=S.body(L,0),R=unitRig(L,{bare:true,detail:1}),K=CRITTERS3D[e.k];if(!b||b.near>Q.corners||b.far>b.near||R.bones.length>RIG3D.joints||!R.points.every(Number.isFinite)){bad.push(name(e));continue}
    for(const c of e.k==='hare'?['rest','sink','bow','graze','run']:e.k==='fly'?['fly']:e.k==='fish'?['leap']:['sit','run'])for(const t of [0,.15,.4,.6,.85,1]){const v=skin(R,c,t),y=low(v);if(!v.every(p=>p.every(Number.isFinite)))bad.push(name(e)+' '+c+t);
      if(e.k!=='fish'&&(y<-1.2||y>1.4&&e.k!=='fly'))sunk.push(name(e)+' '+c+t+' '+y.toFixed(1))}
    // (as big as its picture, or a little over: its longer side, px of a figure, a fine px each)
    const g=AMB_LOOK.ground[e.k],v=skin(R,e.k==='hare'?'rest':e.k==='fly'?'fly':e.k==='fish'?'leap':'sit',e.k==='fly'?.28:.5),w=Math.max(span(v,0),span(v,2),e.k==='squirrel'?span(v,1):0)*K.size,to=g?Math.max(g.w,g.h):e.k==='fly'?3:4;
    if(w<to*.85||w>to*1.9)size.push(name(e)+' '+w.toFixed(1)+' of '+to)
  }
  r.ok(!bad.length,'each has a body near and far, and every clip: '+(bad.join()||all.length));
  r.ok(!sunk.length,'on the ground, not in it nor over it: '+(sunk.slice(0,8).join()||'all'));
  r.ok(!size.length,'about as big as its picture: '+(size.join()||'all'));
  {const R=unitRig(Critters3D.look(one('squirrel')),{bare:true,detail:1}),part=(v,j)=>v.filter((p,i)=>R.joints[i*4]===j.userData.i),a=skin(R,'sit',0),b=skin(R,'run',0);
    r.ok(mean(part(a,R.tip),1)>mean(part(a,R.hip),1)+2&&mean(part(a,R.head),1)>mean(part(b,R.head),1)+1&&mean(part(b,R.tip),2)<-5,'a squirrel sits up under its tail, and runs low with its tail out behind')}
  {const R=unitRig(Critters3D.look(one('fly')),{bare:true,detail:1}),tip=t=>{const v=skin(R,'fly',t),q=v.filter((p,i)=>R.joints[i*4]===R.wings[1].j.userData.i);return mean(q,1)-R.hip.position.y};r.ok(tip(0)>1&&tip(.5)<-.4,'a butterfly\'s wings go up over its back and down under it')}
  {const R=unitRig(Critters3D.look(one('fish')),{bare:true,detail:1}),nose=t=>{R.act('leap',t);return -R.hip.rotation.x};r.ok(nose(0)>.8&&Math.abs(nose(.5))<.05&&nose(1)<-.8,'a fish comes out nose up and goes in nose down')}
  {const k=['w_hare','w_rabbit','hare','snowhare'];r.ok(k.every(q=>BEASTS3D[q].earLong&&BEASTS3D[q].ears[4]>1),'hares and rabbits have broad ears, not horns')}

  // ---- put in the entry drawn: a model each, no shadow of its own, no draw of Math.random, not told to the men's shadows
  {let n=0;M.begin(1);// (every body made and every clip baked first: three.js names what it makes by Math.random)
   for(const e of all){Critters3D.put(e,.5);const b=S.body(Critters3D.look(e),0);for(const c of e.k==='hare'?['rest','sink','bow','graze','run']:e.k==='fly'?['fly']:e.k==='fish'?['leap']:['sit','run'])S.pose(b.stance,c,0)}Math.random=()=>{n++;return .5};M.begin(1);const g=M.sig,ok=all.map(e=>Critters3D.put(e,.5)),d=M.data;
    r.ok(ok.every(Boolean)&&M.n===all.length,'each stands as a model');r.ok(M.sig===g&&all.every((e,i)=>d[i*AT+10]===0)&&!n,'no shadow of its own, and no draw of Math.random: '+n)}
  {const at=e=>{M.begin(1);const ok=Critters3D.put(e);return{ok,n:M.n,a:M.data[M.j+12],up:M.data[M.j+19]}};
    const f=at(one('fly',{t:3})),g=at(one('fly',{t:.3})),h=at(one('hare',{st:'bolt',run:75})),i=at(one('squirrel',{st:'dart',run:15}));
    r.ok(Math.abs(f.up-M.line(ambFlutter(one('fly',{t:3}))-1))<1e-3&&f.up>0&&Math.abs(g.a-.5)<.01,'a butterfly flutters over the ground, fading in');r.ok(Math.abs(h.a-.5)<.01&&i.ok&&!i.n,'a hare fades as it gets away; a squirrel in the trees is not there')}
  // (a hare: lying, its head down to graze between, in a leap as it bolts)
  {const keep=performance.now;let t=1e6;performance.now=()=>t;try{const e=one('hare'),c=new Set();for(let i=0;i<400;i++){t+=33;e.t+=.033;M.begin(1);Critters3D.put(e);c.add(C.G.clip)}e.st='bolt';e.run=9;M.begin(1);World3D.now.footX=9;Critters3D.put(e);c.add(C.G.clip);
      for(let i=0;i<20;i++){t+=33;World3D.now.footZ+=2;M.begin(1);Critters3D.put(e)}World3D.now.footX=World3D.now.footZ=0;
      r.ok(['rest','sink','bow','graze','run'].every(k=>c.has(k))&&Math.abs(C.going.get(e).d-Math.PI/2)<.15,'a hare lies, grazes and bolts, headed the way it goes: '+[...c].join())}finally{performance.now=keep}}
  // (a fish: up out of its water and back, faint under it)
  {const y=u=>{M.begin(1);Critters3D.put(one('fish'),u);const d=M.data,j=M.j;return[d[j+1],d[j+11]]},a=y(0),b=y(.5),c=y(1);r.ok(b[0]>a[0]+1&&Math.abs(a[0]-c[0])<1e-3&&a[1]>0&&b[1]===0,'a fish leaps up out of the water and goes back into it')}

  // ---- the picture instead
  {M.begin(1);Q.critters=false;r.ok(!all.some(e=>Critters3D.put(e,.5))&&!M.n,'switched off (WORLD3D.units.critters): the pictures');Q.critters=true;M.distant=true;r.ok(!all.some(e=>Critters3D.put(e,.5))&&!M.n,'zoomed far out: the pictures');M.distant=false;M.begin(1);M.plain=true;r.ok(all.some(e=>Critters3D.put(e,.5))&&M.n>0,'a slow frame up close: models still');M.plain=false;
    World3D.now=null;r.ok(!all.slice(0,-1).some(e=>Critters3D.put(e)),'in the 2D view: the pictures')}
}
