'use strict';
/* the birds' models (gfx/birds3d.js) and a caravan's ox and drover (gfx/wagons3d.js): every species' two bodies and clips, its feet on
   the ground and its wings over it, its bill down to its food, its beat its picture's, a model or a picture but never both, and off */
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
  const V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,scene,null,()=>0,cam),S=M.store,A=M.birds,sp=Object.keys(BIRDS3D);
  const low=a=>a.reduce((m,p)=>Math.min(m,p[1]),1e9),wide=a=>a.reduce((m,p)=>Math.max(m,p[0]),-1e9)*2,AT=UNIT_AT.size;
  Q.on=Q.mounts=Q.beasts=Q.birds=true;Q.make=1e3;Q.cards=0;Q.plain=0;ctx={__tape:{units:M}};M.begin(1);

  // ---- every species, standing and flying
  r.ok(Object.keys(AMB_LOOK.air).every(k=>BIRDS3D[k])&&Object.values(PETS).every((p,i)=>BIRDS3D[Object.keys(PETS)[i]])&&['crow','raven','vulture'].every(k=>BIRDS3D[k]),'every ambient bird, pet and carrion bird has its model: '+sp.join());
  const bad=[],sunk=[],flat=[],bill=[],size=[];
  for(const k of sp)for(const air of k==='bat'?[true]:[false,true]){
    const L=Birds3D.look(k,air),b=S.body(L,0),R=unitRig(L,{bare:true,detail:1}),K=BIRDS3D[k];if(!b||b.near>Q.corners||b.far>b.near||R.bones.length>RIG3D.joints||!R.points.every(Number.isFinite)){bad.push(k+air);continue}
    for(const c of air?['fly','soar','tuck']:['idle','walk','peck','peck:long','swim','preen'])for(const t of [0,.15,.4,.6,1]){const v=skin(R,c,t);if(!v.every(p=>p.every(Number.isFinite)))bad.push(k+' '+c+t);
      if(!air&&K.leg&&c!=='swim'){const y=low(v);if(y<-1||y>.6)sunk.push(k+' '+c+t+' '+y.toFixed(1))}}
    // (its wings beat: up over its back and down under it, out to its span between; at its food its bill is down there)
    if(air){const tip=t=>{const v=skin(R,'fly',t),h=R.wings[1].hand.userData.i,q=v.filter((p,i)=>R.joints[i*4]===h);return q.reduce((a,p)=>a+p[1],0)/q.length-K.body[0]},u=tip(0),d=tip(.5);if(!(u>1.5&&d<-.4))flat.push(k+' '+u.toFixed(1)+' '+d.toFixed(1));
      const w=wide(skin(R,'soar',0))*K.size,real=AMB_LOOK.air[k].span;if(w<K.span*K.size*.85||w>K.span*K.size*1.05)size.push(k+' '+w.toFixed(1)+' of '+real)}
    else if(K.bill){const head=t=>{const v=skin(R,'peck',t),h=R.head.userData.i;return low(v.filter((p,i)=>R.joints[i*4]===h))},d=head(.15),u=head(.6);if(!(d<1.6&&d>-1&&u>d+1))bill.push(k+' '+d.toFixed(1)+' '+u.toFixed(1))}
  }
  r.ok(!bad.length,'each has a body standing and one flying, and every clip: '+(bad.join()||sp.length));
  r.ok(!sunk.length,'on the ground, not in it: '+(sunk.slice(0,8).join()||'all'));
  r.ok(!flat.length&&!size.length,'its wings beat up over it and down under it, and gliding reach its span: '+([...flat,...size].join()||'all'));
  r.ok(!bill.length,'pecking, its bill reaches the ground, and comes up again: '+(bill.join()||'all'));

  // ---- its beat: gliding when its picture glides
  {const off=[];if(!reducedMotion())for(const k of sp){const o=AMB_LOOK.air[k];for(let t=0;t<o.bout*2;t+=.13){const g=Birds3D.beat(k,t).clip!=='fly',q=t%o.bout/o.bout>=1-o.glide;if(g!==q)off.push(k+t)}}
    r.ok(!off.length,'it beats and glides when its picture does: '+(off.slice(0,4).join()||'all'))}

  // ---- in the air: over its ground, its head the way it goes, no shadow of its own, then no picture of it
  {M.begin(1);A.fly({},'crow',0,0,0,9,1,0,1);A.fly({},'crow',0,0,0,9,1,1.9,1);// (its body made: three.js names its joints by Math.random)
   const m={},keep=performance.now;let t=1e6;performance.now=()=>t;let n=0;Math.random=()=>{n++;return .5};
    try{for(let i=0;i<60;i++){t+=33;M.begin(1);A.fly(m,'crow',i*.5,0,3,12,.5,i*.033,.5)}}finally{performance.now=keep}
    const d=M.data,j=M.j;r.ok(M.n===1&&A.flown.has(m)&&Math.abs(d[j+1]-3-M.line(12))<1e-3&&Math.abs(d[j+19]-M.line(12))<1e-3&&Math.abs(d[j+12]-.5)<1e-3,'it flies its height over its ground, as faint as it is');
    r.ok(Math.abs(A.going.get(m).d)<.1&&d[j+10]===0&&n===0,'headed the way it goes; no shadow of its own; no draw of Math.random ('+[A.going.get(m).d,d[j+10],n]+')');
    M.begin(1);r.ok(!A.flown.size,'the next frame it is a picture again until it is put')}

  // ---- on the ground, in the entry drawn now
  {World3D.now={footX:0,footZ:0,up:0};M.begin(1);const all=sp.filter(k=>k!=='bat').map(k=>Birds3D.ground({},k,1,0,{clip:'peck',t:.2,face:-1,ph:1}));r.ok(all.every(Boolean)&&M.n===all.length,'on the ground each stands as a model');
    const b={sp:'raven',x:0,y:0,dir:1,t:1,ph:0,alpha:1};M.begin(1);r.ok(Birds3D.onBody(b)&&M.n===1,'a carrion bird on the fallen too');
    M.begin(1);Q.birds=false;r.ok(!Birds3D.ground({},'duck',0,0,{clip:'idle',t:0})&&!A.fly({},'crow',0,0,0,9,1,0,1)&&!M.n,'switched off (WORLD3D.units.birds): the pictures');Q.birds=true;
    World3D.now=null;r.ok(!Birds3D.ground({},'duck',0,0,{clip:'idle',t:0}),'in the 2D view: the pictures')}

  // ---- a caravan's ox and its drover
  {const tape=World3D.tape,W=new Wagons3D(V,scene),dry={stand:(x,z,y)=>y};World3D.tape={units:M};World3D.now={footX:0,footZ:0,up:0};
    try{const has=k=>(W.groups.get(k)?.n||0)>0,go=(moving,yaw=0)=>{M.begin(1);W.begin();W.place(0,0,yaw,dry,false);W.draw('cart','#3a6ac0',{grain:3},moving?20:0,moving?2:0);return M.n},n=go(true),A0=M.data,j=M.j;
      r.ok(n===2&&has('yoke')&&!has('team')&&!has('hoof')&&!has('boot'),'the ox and its drover are models in their yoke, their plain ones gone');
      const k=cvK(),ox=A0[j-AT],man=A0[j];r.ok(ox>0&&man>ox+8*k&&man-ox<24*k,'the drover walks at its head ('+(ox/k).toFixed(0)+', '+(man/k).toFixed(0)+' px ahead of the cart)');
      const at=(a)=>{go(true,a);const e=M.j-AT;return Math.hypot(M.data[e]-Math.cos(a)*ox,M.data[e+2]+Math.sin(a)*ox)};r.ok([0,1.2,2.6,-2].every(a=>at(a)<.01),'whichever way the cart is turned, the ox is in front of it');
      Q.beasts=false;go(true);r.ok(M.n===0&&has('team')&&has('hoof')&&!has('yoke'),'switched off: the plain ones');Q.beasts=true;
      M.begin(1);W.begin();W.place(0,0,0,dry,true);W.draw('abandoned','#888888',{},0,0);r.ok(M.n===0,'an abandoned cart has neither')
    }finally{World3D.tape=tape}}
}
