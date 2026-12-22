'use strict';
/* the mounts' and the beasts' models (gfx/beast3d.js, gfx/beastrig3d.js): every kind's body and its clips, its feet on the ground, a
   rider in his saddle, the fallen, and the off switches */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const Q=WORLD3D.units,kept={...Q},was=ctx,now=World3D.now;try{run(r)}catch(e){r.exc(e)}finally{Object.assign(Q,kept);ctx=was;World3D.now=now}r.out()};
  document.body.appendChild(s)
};
// (a rig's corners where a stance of it has them: [x, y, z] each, joint for joint)
function skin(r,clip,t){
  r.act(clip,t);r.hip.updateMatrixWorld(true);const v=new THREE.Vector3(),P=r.points,out=[];
  for(let i=0;i<P.length/3;i++){const b=r.bones[r.joints[i*4]],u=b.userData;v.set(P[i*3]-u.x,P[i*3+1]-u.y,P[i*3+2]-u.z).applyMatrix4(b.matrixWorld);out.push([v.x,v.y,v.z])}
  return out
}
function run(r){
  const T=THREE,Q=WORLD3D.units,gl=new T.WebGLRenderer({preserveDrawingBuffer:true});gl.setSize(160,96);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200);scene.add(new T.AmbientLight(0xffffff,3));
  const V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,scene,null,()=>0,cam),S=M.store,A=M.beasts,kinds=Object.keys(BEASTS3D),low=a=>Math.min(...a.map(p=>p[1])),high=a=>Math.max(...a.map(p=>p[1]));
  Q.on=Q.mounts=Q.beasts=true;Q.make=1e3;Q.cards=0;Q.plain=0;M.begin(1);

  // ---- every kind: a body, a plainer one, its clips
  const bad=[],info=[],rigs={};
  for(const k of kinds){
    const L={beast:k,coat:BEASTS3D[k].coat,team:'blue'},b=S.body(L,0),R=rigs[k]=unitRig(L,{bare:true,detail:1});if(!b){bad.push(k);continue}
    info.push(k+' '+b.near/3+'/'+b.far/3);if(!(b.far<=b.near&&b.near<=Q.corners&&R.bones.length<=RIG3D.joints&&R.points.every(Number.isFinite)))bad.push(k+' body');
    for(const c of Object.keys(R.clips))for(const how of c==='fall'?R.falls||['side','slump']:[''])for(const t of [0,.3,.7,1]){const p=S.pose(b.stance,how?c+':'+how:c,t),N=RIG3D.joints,d=S.poses.image.data.subarray(p*N*8,(p+1)*N*8);if(!(d.every(Number.isFinite)&&d.some(v=>v)))bad.push(k+' '+c+t)}
  }
  r.info(info.join(', '));r.ok(kinds.length&&!bad.length,'every kind has its body, a plainer one and every clip: '+(bad.join()||kinds.length));

  // ---- feet on the ground they tread
  const sunk=[],float=[],slide=[];
  for(const k of kinds){
    const R=rigs[k],K=R.K;if(!K.fore)continue;
    for(const c of ['idle','walk','trot','run','hit'])for(let t=0;t<1;t+=.1){const y=low(skin(R,c,t));if(y<-.7)sunk.push(k+' '+c+t.toFixed(1)+' '+y.toFixed(1));if(c!=='run'&&c!=='trot'&&y>.6)float.push(k+' '+c+t.toFixed(1)+' '+y.toFixed(1))}
    // (a foot that is down goes back as fast as its body goes on)
    const step=K.step[0],at=t=>{R.act('walk',t);R.hip.updateMatrixWorld(true);return R.legs.map(l=>{const e=l.low.matrixWorld.elements;return[e[13],e[14]]})};
    for(let t=0;t<1;t+=.05){const a=at(t),b=at(t+.02);a.forEach((p,i)=>{const u=(t+BEAST_GAIT.walk[2][i])%1;if(u<BEAST_GAIT.walk[0]*.75-.02&&Math.abs(b[i][1]-p[1]+step*.02)>.2)slide.push(k+i+' '+t.toFixed(2)+' '+(b[i][1]-p[1]).toFixed(2))})}
  }
  r.ok(!sunk.length&&!float.length,'on the ground, not in it, standing and going: '+([...sunk,...float].slice(0,8).join()||'all'));
  r.ok(!slide.length,'no foot slides in a walk: '+(slide.slice(0,6).join()||'none'));
  {const off=[];for(const k of kinds){const R=rigs[k],h0=high(skin(R,'idle',0));for(const how of R.falls||['side','slump']){const a=skin(R,'fall:'+how,1),h=high(a),y=low(a);if(h>h0*.8||y<-2.2||y>1)off.push(k+' '+how+' '+y.toFixed(1)+'..'+h.toFixed(1)+' of '+h0.toFixed(1))}}
    r.ok(!off.length,'the dead lie down on the ground, each way: '+(off.join()||'all'))}

  // ---- riders
  const ride=Object.keys(ST).filter(k=>ST[k].mounted),rl=ride.map(k=>[k,{...unitSprite(k,0,false,0,0,false,true,'#3a6ac0')?.who}]),mine=rl.filter(([,L])=>BEASTS3D[L.mount]);
  r.info('riders '+rl.map(([k,L])=>k+' on '+L.mount).join(', '));
  r.ok(mine.length>3&&mine.every(([,L])=>mountLooks(L)&&unitLooks(L)),'a rider on a mount with a body stands with it');
  const kn=rl.find(([k])=>k==='hum_knight')[1],hb=rl.find(([k])=>k==='hum_hbow')[1];
  r.ok(mountLook(kn)===mountLook(kn)&&mountLook(kn).barded&&!mountLook(hb).barded&&mountLook(hb).saddled,'his mount\'s look is his own: barded, or saddled');
  {const out=[];
    for(const [k,L] of mine)for(const [c,t] of [['idle',0],['walk',.3],['trot',.6],['run',.2],['rear',1]]){
      M.begin(1);if(!A.ride(L,0,5,2,-3,1,.7,c,t,.1,'seat',0)||M.n!==2){out.push(k+' none');continue}
      const j=M.j,a=M.data,m=j-UNIT_AT.size,K=BEASTS3D[L.mount],d=Math.hypot(a[j]-a[m],a[j+2]-a[m+2]),up=a[j+1]-a[m+1];if(Math.abs(a[j+19]-up)>1e-3||d>K.seat[0]||up<K.seat[0]*.6||up>K.seat[0]*2)out.push(k+' '+c+' '+up.toFixed(1)+' '+d.toFixed(1))}
    r.ok(!out.length,'two bodies, he in the saddle whatever it does, his shadow from its ground: '+(out.join()||'all'))}
  {M.begin(1);A.ride(kn,0,0,0,0,1,0,'idle',0,0,'seat',0,0,6);const dry=M.data[M.j+11],wet=M.data[M.j-UNIT_AT.size+11];r.ok(wet>0&&dry<wet-10,'the water up his horse\'s legs is that much further down on him')}

  // ---- how it goes: its gait by its pace
  {const K=BEASTS3D.horse,go=v=>{const who={id:1},keep=performance.now;let t=1e6,x=0,g;performance.now=()=>t;try{for(let i=0;i<60;i++){t+=16;x+=v*.016;g=A.gait(who,K,x,0,1,true).clip}}finally{performance.now=keep}return g};
    const p=[K.from[0]*.5,(K.from[0]+K.from[1])/2,K.from[1]*1.5].map(go);r.ok(p.join()==='walk,trot,run','it walks, trots and gallops by the ground it covers: '+p);
    const who={id:2};A.gait(who,K,0,0,1,true);r.ok(A.gait(who,K,0,0,1,false).clip==='idle','and stands when it stands')}

  // ---- struck, down and dead
  {const c={x:0,y:0,face:1};M.begin(1);r.ok(A.falls({id:3},kn,{fall:'back',ride:'clear'},1,0,0,0,1,0)&&M.n===2,'a rider and his mount fall together');
    const a=M.data,d=Math.hypot(a[0]-a[UNIT_AT.size],a[2]-a[UNIT_AT.size+2]);r.ok(d>5&&d<14&&a[UNIT_AT.size+1]<2,'he beside it on the ground: '+d.toFixed(1)+' off')}
  {M.begin(1);const was=B;B={t:1};try{r.ok(A.down({id:5},kn,0,0,0,1,0,{t:1})&&M.data[M.j+1]>BEASTS3D.horse.seat[0],'knocked back, he keeps the saddle as his horse rears')}finally{B=was}}

  // ---- the off switches, and what it all costs
  Q.mounts=false;M.begin(1);const none=!unitLooks(kn)&&!M.put(kn,0,0,0,0,1,0,'idle',0,'idle',0)&&M.n===0,foot=M.put(unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who,0,0,0,0,1,0,'idle',0,'idle',0);Q.mounts=true;
  r.ok(none&&foot,'WORLD3D.units.mounts false: riders are pictures again, men on foot still stand');
  M.begin(1);for(let i=0;i<40;i++)A.ride(mine[i%mine.length][1],0,i%10*8-36,0,-(i/10|0)*9,1,i,'trot',i/7,0,'seat',0);M.end();
  r.ok(M.n===80&&scene.children.filter(m=>m.visible&&m.isMesh&&m.material.type!=='ShaderMaterial').length===1,'40 riders are 80 bodies in the men\'s one draw');
  const px=new Uint8Array(160*96*4),shot=()=>{gl.render(scene,cam);const g=gl.getContext();g.readPixels(0,0,160,96,g.RGBA,g.UNSIGNED_BYTE,px);let n=0;for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]>30)n++;return n};
  gl.setClearColor(0,1);const some=shot();M.begin(1);M.end();r.ok(some>1500&&shot()===0,'and they are drawn: '+some+' px');
  gl.dispose()
}
