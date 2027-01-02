'use strict';
/* the mounts' and the beasts' models (gfx/beast3d.js, beastrig3d.js, monsterrig3d.js): every kind's body and its clips, its feet on the
   ground, a rider in his saddle, every beast's look and its deaths, the fallen, and the off switches */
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
  const bad=[],info=[],rigs={},monsters=[];
  const models=['spider','scorpion','slime','wyrm','dragon','griffin','drake','strider'];
  for(const k of kinds){
    const C=BEASTS3D[k].coat,L={beast:k,coat:C,ramp:/^#/.test(C),v:0,team:'blue',saddled:k.startsWith('mount_')},b=S.body(L,0),R=rigs[k]=unitRig(L,{bare:true,detail:1});if(!b){bad.push(k);continue}
    if(!b.surface)bad.push(k+' missing texture');
    for(let i=0;i<b.near+b.far;i++){
      const slot=(b.start+32+i)*4+3,tile=S.bits[slot]>>>24&31;
      if(tile!==(i<b.near?R.joints[i*4+1]:0)||tile>UnitAtlas.gold){bad.push(k+' surface at '+i);break}
    }
    if(models.includes(k))monsters.push(b);
    info.push(k+' '+b.near/3+'/'+b.far/3);if(!(b.far<=b.near&&b.near<=Q.corners&&R.bones.length<=RIG3D.joints&&R.points.every(Number.isFinite)))bad.push(k+' body');
    for(const c of Object.keys(R.clips))for(const how of c==='fall'?R.falls:[''])for(const t of [0,.3,.7,1]){const p=S.pose(b.stance,how?c+':'+how:c,t),N=RIG3D.joints,d=S.poses.image.data.subarray(p*N*8,(p+1)*N*8);if(!(d.every(Number.isFinite)&&d.some(v=>v)))bad.push(k+' '+c+t)}
  }
  r.info(info.join(', '));r.ok(kinds.length&&!bad.length,'every kind has its body, a plainer one and every clip: '+(bad.join()||kinds.length));

  const rows=monsters.reduce((sum,b)=>sum+b.rows,0);
  r.ok(monsters.length===models.length&&rows<=28&&monsters.every(b=>b.near<=1060*3&&b.far<=488*3),
    'the eight monsters fit their shared draw and texture budgets: '+rows+' rows');

  {
    const pack=['wolf','alpha_wolf','bear','ice_bear','boar','tiger'].map(k=>beastLook(k,1,0));
    pack.push(mountLook({mount:'wolf'}),mountLook({mount:'warg'}));
    const bodies=pack.map(L=>S.body(L,0)),space=bodies.reduce((n,b)=>n+b.rows,0);
    r.ok(space<=25&&bodies.every(b=>b.near<=646*3&&b.far<=440*3),
      'wolves, saddled mounts and large game stay within the original draw budgets: '+space+' rows');
    const wolf=BEASTS3D.mount_wolf,warg=BEASTS3D.warg;
    r.ok(warg.jaw.rows[1][2]>wolf.jaw.rows[1][2]&&warg.seat.every((v,i)=>v===wolf.seat[i]),
      'the warg has a wider jaw and keeps the riding wolf’s seat')
  }

  {
    const span=(R,clip,t)=>{
      const pts=skin(R,clip,t);
      return Math.max(...pts.map(p=>Math.abs(p[0])))
    };
    for(const k of ['griffin','dragon','drake']){
      const R=rigs[k],rest=span(R,'idle',0);
      const spread=Math.max(...[0,.25,.5,.75].map(t=>span(R,'fly',t)));
      r.ok(rest>R.K.wing.at[2]&&spread>rest*1.1,k+' opens its folded wings in flight')
    }
  }

  {
    for(const R of [rigs.horse,rigs.wolf]){
      R.act('idle',.25);
      r.ok(R.ears.length===2&&R.ears[0].rotation.x<-.3&&Math.abs(R.ears[1].rotation.x)<.01,'the ears turn independently');
      R.act('walk',.25);
      r.ok(R.ears.every(e=>!e.rotation.x&&!e.rotation.z),'ear flicks end when walking starts')
    }
    for(const R of [rigs.wolf,rigs.bear,rigs.tiger,rigs.griffin,rigs.dragon]){
      const pose=(c,t)=>{R.act(c,t);return R.bones.flatMap(b=>b.quaternion.toArray())};
      const hit=pose('atk',.4),a=pose('idle',.25),b=pose('idle',.75);
      r.ok(a.some((n,i)=>Math.abs(n-b[i])>.05),'the idle changes through its cycle');
      r.ok(pose('atk',.4).every((n,i)=>Math.abs(n-hit[i])<1e-6),'the idle leaves no rotation on the next strike')
    }
  }
  {
    const {wolf,warg,bear,tiger,boar,griffin,dragon}=rigs;
    const at=(R,t,c='atk')=>{R.act(c,t);R.hip.updateMatrixWorld(true);return R.head.matrixWorld.elements.slice(12,15)};
    const paw=(R,i)=>R.legs[i].low.matrixWorld.elements.slice(12,15);
    const lowHead=at(wolf,.3)[1],open=wolf.jaw.rotation.x;
    r.ok(lowHead<wolf.head.userData.y&&at(wolf,.55)[2]>wolf.head.userData.z&&wolf.jaw.rotation.x<open*.1,'wolf lunges low and closes its jaws');
    at(wolf,.73);at(warg,.73);
    r.ok(warg.hip.position.z-warg.hip.userData.z>wolf.hip.position.z-wolf.hip.userData.z+1,'warg holds its weight forward longer');
    at(bear,.3);const raised=paw(bear,0);at(bear,.65);
    r.ok(raised[1]>bear.K.fore.up[0]&&paw(bear,0)[0]>raised[0]+1&&paw(bear,0)[2]>raised[2],'bear rises then sweeps a paw across');
    r.ok(Array.from({length:12},(_,i)=>low(skin(boar,'atk:plain',i/11))).every(y=>y>-.3),'the distant boar keeps its snout above ground');
    const dip=at(boar,.3)[1];r.ok(at(boar,.65)[1]>dip+1,'boar tosses its tusks up');
    at(tiger,.5);const left=paw(tiger,0)[2]-paw(tiger,1)[2];at(tiger,.5,'atk:right');
    r.ok(left>1&&Math.abs(left+paw(tiger,0)[2]-paw(tiger,1)[2])<1e-5,'the two pounces exchange leading paws');
    at(griffin,.36);const wing=griffin.wings[1].arm.rotation.z;at(griffin,.55);
    r.ok(wing>griffin.wings[1].arm.rotation.z+.5&&paw(griffin,1)[2]>griffin.K.fore.low[1]+2,'griffin drives both talons forward on a downstroke');
    const cocked=at(dragon,.3),bite=at(dragon,.55);
    r.ok(bite[2]>cocked[2]+4&&bite[1]<cocked[1]-4&&dragon.jaw.rotation.x<.1&&at(dragon,.69)[0]>cocked[0]+1,'dragon sweeps its neck and snaps its jaws');
    const u={wind:{}},first=A.tigerPaw(u);u.wind=null;u.atkAt=1;
    r.ok(A.tigerPaw(u)===first&&A.tigerPaw(u)===first,'one leading paw from windup through recovery');
    u.wind={};const next=A.tigerPaw(u);u.wind=null;u.atkAt=2;
    r.ok(next!==first&&A.tigerPaw(u)===next,'next attack uses the other paw');
  }
  // ---- feet on the ground they tread
  const sunk=[],float=[],slide=[];
  for(const k of kinds){
    const R=rigs[k],K=R.K;if(!K.fore)continue;
    for(const c of ['idle','walk','trot','run','hit:front','hit:back','hit:left','reel:front','reel:back','reel:right'])for(let t=0;t<1;t+=.1){const y=low(skin(R,c,t));if(y<-.7)sunk.push(k+' '+c+t.toFixed(1)+' '+y.toFixed(1));if(c!=='run'&&c!=='trot'&&y>.6)float.push(k+' '+c+t.toFixed(1)+' '+y.toFixed(1))}
    // (a foot that is down goes back as fast as its body goes on)
    const walk=R.motion?.walk||BEAST_GAIT.walk,step=K.step[0],at=t=>{R.act('walk',t);R.hip.updateMatrixWorld(true);return R.legs.map(l=>{const e=l.low.matrixWorld.elements;return[e[13],e[14]]})};
    for(let t=0;t<1;t+=.05){const a=at(t),b=at(t+.02);a.forEach((p,i)=>{const u=(t+walk[2][i])%1;if(u<walk[0]*.75-.02&&Math.abs(b[i][1]-p[1]+step*.02)>.2)slide.push(k+i+' '+t.toFixed(2)+' '+(b[i][1]-p[1]).toFixed(2))})}
  }
  r.ok(!sunk.length&&!float.length,'on the ground, not in it, standing and going: '+([...sunk,...float].slice(0,8).join()||'all'));
  r.ok(!slide.length,'no foot slides in a walk: '+(slide.slice(0,6).join()||'none'));
  {const off=[];for(const k of kinds){const R=rigs[k],h0=high(skin(R,'idle',0));for(const how of R.falls){const a=skin(R,'fall:'+how,1),h=high(a),y=low(a);if(h>h0*(how==='back'||how==='wing'||k==='spider'?1.4:how==='slump'&&BEASTS3D[k].earBack>1?.95:.85)||y<-3.1*Math.max(1,h0/20)||y>1)off.push(k+' '+how+' '+y.toFixed(1)+'..'+h.toFixed(1)+' of '+h0.toFixed(1))}}
    r.ok(!off.length,'the dead lie down on the ground, each way: '+(off.join()||'all'))}

  // ---- riders
  {
    const kit=(mount,gear={})=>mountLook(lookOf('hero',0,true,0,null,null,{...emptyGear(),mount:'m_'+mount,...gear}));
    const breeds=['horse','pony','mule','destrier','courser','camel'],kinds=breeds.map(name=>kit(name).beast);
    const [horse,pony,mule,war,courser,camel]=kinds.map(k=>BEASTS3D[k]);
    r.ok(new Set(kinds).size===breeds.length&&mountKind({mount:'horse'})==='horse'&&!mountLooks({mount:null,mountModel:'m_camel'}),'six distinct models, with ordinary cavalry and dismounted heroes unchanged');
    r.ok(pony.seat[0]<horse.seat[0]&&war.seat[0]>horse.seat[0]&&mule.ears[3]>2*horse.ears[3]&&courser.trunk[3][2]<horse.trunk[3][2],'pony and warhorse seat heights, mule ears and lean courser');
    r.ok(camel.packAt<camel.hump[1]&&camel.hump[1]<camel.seat[1]&&camel.fore.end==='pad','the camel carries its rider ahead of the hump and its packs behind');
    const gear={mhead:'g_chanfron_4',marmor:'g_barding_2',macc:'g_saddlebags_5'},pack=kit('horse',gear),seat=kit('horse',{...gear,macc:'g_saddle_3'});
    r.ok(pack.bags&&!pack.saddle&&seat.saddle&&!seat.bags&&pack.chanfron===heroBard(4)&&pack.bard===heroBard(2),'a separate faceplate, body armour and choice of saddle or packs');
    r.ok(kit('mule').bags&&kit('destrier').barded&&!kit('horse').barded,'the pack mule and destrier keep their own kit');
    for(const [base,slot] of [['saddle','macc'],['saddlebags','macc'],['chanfron','mhead'],['barding','marmor']]){
      const keys=MATERIALS.map((_,i)=>beastKey(kit('horse',{[slot]:gearId(base,i)})));
      r.ok(new Set(keys).size===MATERIALS.length&&!keys.includes(beastKey(kit('horse'))),base+' changes the cached model at every tier')
    }
    const bad=[];
    for(const name of Object.keys(MOUNTS)){
      const L=kit(name,gear),near=unitRig(L,{bare:true,detail:1}),far=unitRig(L,{bare:true,detail:2});
      if(breeds.includes(name)){
        const bare=rigs[L.beast];
        if(near.bones.length!==bare.bones.length||far.bones.length!==bare.bones.length||near.stanceKey!==bare.stanceKey)bad.push(name+' skeleton');
        for(const [clip,t] of [['idle',0],['trot',.4],['run',.65],['rear',1]]){
          near.act(clip,t);near.hip.updateMatrixWorld(true);
          const seat=near.seat.matrixWorld.elements;
          if(!seat.every(Number.isFinite)||seat[13]<near.K.seat[0]*.65)bad.push(name+' '+clip)
        }
      }
      if(near.points.length/3>Q.corners||far.points.length>=near.points.length||!skin(near,'run',.62).every(v=>v.every(Number.isFinite)))bad.push(name)
    }
    r.ok(!bad.length,'equipped mounts run within the mesh budget with a simpler distant model '+bad.join(', '))
  }
  const ride=Object.keys(ST).filter(k=>ST[k].mounted),rl=ride.map(k=>[k,{...unitSprite(k,0,false,0,0,false,true,'#3a6ac0')?.who}]),mine=rl.filter(([,L])=>BEASTS3D[mountKind(L)]);
  r.info('riders '+rl.map(([k,L])=>k+' on '+L.mount).join(', '));
  r.ok(mine.length===rl.length&&mine.every(([,L])=>mountLooks(L)&&unitLooks(L)),'a rider on a mount with a body stands with it');
  const kn=rl.find(([k])=>k==='hum_knight')[1],hb=rl.find(([k])=>k==='hum_hbow')[1];
  r.ok(mountLook(kn)===mountLook(kn)&&mountLook(kn).barded&&!mountLook(hb).barded&&mountLook(hb).saddled,'his mount\'s look is his own: barded, or saddled');
  {const out=[];
    for(const [k,L] of mine)for(const [c,t] of [['idle',0],['walk',.3],['trot',.6],['run',.2],['rear',1]]){
      M.begin(1);if(!A.ride(L,0,5,2,-3,1,.7,c,t,.1,'seat',0)||M.n!==2){out.push(k+' none');continue}
      const j=M.j,a=M.data,m=j-UNIT_AT.size,K=BEASTS3D[mountKind(L)],d=Math.hypot(a[j]-a[m],a[j+2]-a[m+2]),up=a[j+1]-a[m+1];if(Math.abs(a[j+19]-up)>1e-3||d>K.seat[0]||up<K.seat[0]*.6||up>K.seat[0]*2)out.push(k+' '+c+' '+up.toFixed(1)+' '+d.toFixed(1))}
    r.ok(!out.length,'two bodies, he in the saddle whatever it does, his shadow from its ground: '+(out.join()||'all'))}
  {M.begin(1);A.ride(kn,0,0,0,0,1,0,'idle',0,0,'seat',0,0,6);const dry=M.data[M.j+11],wet=M.data[M.j-UNIT_AT.size+11];r.ok(wet>0&&dry<wet-10,'the water up his horse\'s legs is that much further down on him')}

  {const old=B,u={id:43,team:0,x:20,y:20,hp:10,face:1,type:'hum_knight',look:kn,s:{spd:36},afoot:true,remount:'order'};
    const h=u.horse={rider:u,x:20,y:20,look:kn,dir:0,side:1},height=BEASTS3D[mountKind(kn)].seat[0];
    B={t:2,over:true};try{
      const pose=t=>{u.mountT=t*DISMOUNT.mountT;return Beasts3D.mounting(u,{l:0})};
      const end=pose(1),half=pose(.55);
      r.ok(end.lift===height&&Math.abs(end.dz)<.001&&half.lift>0&&half.lift<height&&half.dz<0,'climbs from the flank to the saddle');
      M.begin(1);
      r.ok(M.fight(u,false,null,false,0)&&A.loose(h)&&M.n===2&&M.data[M.j-UNIT_AT.size+19]>0,'one rider, one horse and the shadow on the ground during the climb');
      h.side=-1;const other=pose(.55);
      r.ok(other.clip!==half.clip&&Math.abs(other.dz+half.dz)<.001&&other.lift===half.lift,'mirrored approach from the other flank');
      u.remount=null;h.offAt=B.t-RIDING3D.stepOff*.45;
      const off=Beasts3D.mounting(u,{l:0});
      r.ok(off.clip===other.clip&&Math.abs(off.lift-other.lift)<.001,'the step down reverses the same motion');
      B.t+=1;r.ok(!Beasts3D.crossing(u)&&Beasts3D.clearance(u,1)<0,'lands clear when ordered to hold');
      u.remount='auto';h.dead=true;r.ok(!pose(.5),'no climb on a dead mount')
    }finally{B=old}
  }

  // ---- riderless mounts
  {const old=B,Q=LOOSE3D,h={rider:{id:0,hp:10},x:20,y:20,look:kn,dir:0,side:1,way:'bolt',mv:true,boltAt:0};
    B={t:0};try{
      const pose=(at,cross=0)=>{B.t=at;return A.loosePose(h,A.as(h.mv?'trot':'idle',.43),cross).clip};
      const R=rigs.horse,neck=c=>{R.act(c,.43);return R.neck.rotation.x};
      r.ok(pose(.1)==='trot:bolt'&&pose(Q.alarm+.1)==='trot'&&neck('trot:bolt')<neck('trot')-.3,'startled, raises the neck without losing the stride');
      Object.assign(h,{way:null,mv:false,stoodAt:2,brakeAt:2});
      R.act('brake',.4);R.hip.updateMatrixWorld(true);
      const back=R.legs[2];
      r.ok(pose(2.2)==='brake'&&pose(3)==='idle'&&back.low.matrixWorld.elements[14]>back.P.low[1]+1&&Math.abs(back.low.matrixWorld.elements[13]-back.P.low[0])<.2,'brakes on a planted hind hoof under the body, then settles');
      const rest=2+Q.rest;
      r.ok(pose(rest+.1)==='bow'&&pose(rest+1)==='graze'&&pose(rest+1,.4)==='idle'&&pose(rest+4)==='idle','bows to graze and lifts the head again, yielding to a remount');
      const stance=S.body(mountLook(kn),0).stance;
      for(const c of ['trot:bolt','brake'])S.pose(stance,c,.4);
      const frames=S.nPose;
      for(const c of ['trot:bolt','brake'])S.pose(stance,c,.6);
      r.ok(S.nPose===frames,'reuses the startled stride and braking frames');
      Object.assign(h,{way:'fight',fights:true,look:{...kn,mount:'warg',coat:'warg',barded:false},biteAt:10,hurtAt:10,biteDir:Math.PI/2});
      const show=at=>{B.t=at;M.begin(1);return A.loose(h)&&M.n===1&&Math.abs(M.data[M.j+5]-1)<.001};
      r.ok(pose(10.1)==='atk'&&show(10.1)&&pose(10+Q.bite+.1)==='hit:front'&&show(10+Q.bite+.1)&&pose(11)==='idle'&&show(11),'bites towards the foe, recoils after contact and holds its facing');
      h.hurtAt=null;r.ok(pose(10.5)==='idle'&&pose(18)==='idle','no phantom counterblow or grazing in combat')
    }finally{B=old}
  }

  // ---- how it goes: its gait by its pace
  {
    const prev=B,clock=performance.now,plain=M.plain,small=M.small;
    let now=1000;B={t:1,paused:false};performance.now=()=>now;
    try{
      M.plain=false;M.small=0;
      const step=(u,k,x,go,dir=0)=>{now+=40;return A.gait(u,BEASTS3D[k],x,0,1,go,dir)};
      const horse={id:5};
      step(horse,'horse',0,false);
      const start=step(horse,'horse',4,true);
      r.ok(start.clip==='run:push'&&Math.abs(start.t-(5*.37+4/BEASTS3D.horse.step[2])%1)<1e-6,'push-off keeps the distance-driven stride');
      for(let i=2;i<=8;i++)step(horse,'horse',i*4,true);
      r.ok(step(horse,'horse',32,false).clip==='brake','the mounted gallop ends on the hind legs');
      const at=step(horse,'horse',32,false).t;
      B.paused=true;r.ok(step(horse,'horse',32,false).t===at,'pause holds the braking pose');B.paused=false;
      r.ok(step(horse,'horse',36,true).clip==='run:push','setting off again interrupts braking');
      r.ok(step(horse,'horse',200,false).clip==='idle','a jump clears the stop');
      step(horse,'horse',204,true);M.plain=true;
      r.ok(step(horse,'horse',204,false).clip==='idle','distant mounts skip braking');M.plain=false;
      for(const k of ['wolf','mount_wolf','bear','tiger']){
        const u={id:6};step(u,k,0,false);step(u,k,6,true);
        const g=step(u,k,12,true,1);
        if(k==='bear')r.ok(g.dir>0&&g.dir<.3,'a running bear turns its weight gradually');
        const turn=step(u,k,18,true,1.4);
        if(k==='tiger')r.ok(turn.clip==='run:left','a tiger balances a sustained turn with its tail');
        const stop=step(u,k,18,false);
        r.ok(stop.clip==='recover'&&rigs[k].clips[stop.clip]&&low(skin(rigs[k],stop.clip,.4))>-.7,k+' settles on its paws');
        for(let i=0;i<11;i++)step(u,k,18,false);
        r.ok(step(u,k,18,false).clip==='idle',k+' finishes recovering')
      }
    }finally{M.plain=plain;M.small=small;performance.now=clock;B=prev}
  }
  {
    const prev=B,plain=M.plain,small=M.small;
    B={t:3};M.plain=false;M.small=0;
    try{
      for(const k of ['dragon','griffin','drake']){
        const K=BEASTS3D[k],u={id:7,type:k,s:{}},f={ph:'rise',t:.16};
        FLIGHTS.set(u,f);
        const air=(d,c='fly')=>A.flight(u,K,1,d,10,A.as(c,.5),f.ph);
        r.ok(air(0).clip==='launch'&&air(0,'flyfire').clip==='flyfire',k+' opens its wings without hiding breath attacks');
        B.t+=.05;f.ph='air';const roll=air(.3).balance.roll;
        r.ok(roll>0&&roll<=BEAST_MOVE.roll,k+' banks into the turn');
        f.ph='dive';f.t=FLIGHT.battle.land*.8;
        r.ok(air(.3).clip==='flare',k+' reaches forward before touchdown');
        const R=rigs[k];R.act('atk',.55);const y=R.hip.position.y;
        r.ok(low(skin(R,'atk:land',.55))>-.7&&R.hip.position.y<y-.2,k+' absorbs impact while striking');
        if(k!=='drake'){
          f.ph='ground';u.atkAt=B.t;
          const hit=A.as('atk',BEAST3D.contact);
          M.begin(1);A.wild(u,beastLook(k,1,0),0,0,0,1,0,false,hit,0,0,0);
          r.ok(hit.clip==='atk:land'&&hit.t===BEAST3D.contact,k+' lands at the attack contact frame')
        }
        FLIGHTS.delete(u)
      }
    }finally{B=prev;M.plain=plain;M.small=small}
  }
  {const K=BEASTS3D.horse,go=v=>{const who={id:1},keep=performance.now;let t=1e6,x=0,g;performance.now=()=>t;try{for(let i=0;i<60;i++){t+=16;x+=v*.016;g=A.gait(who,K,x,0,1,true).clip}}finally{performance.now=keep}return g};
    const p=[K.from[0]*.5,(K.from[0]+K.from[1])/2,K.from[1]*1.5].map(go);r.ok(p.join()==='walk,trot,run','it walks, trots and gallops by the ground it covers: '+p);
    const who={id:2};A.gait(who,K,0,0,1,true);r.ok(A.gait(who,K,0,0,1,false).clip==='idle','and stands when it stands')}

  {
    const mule=rigs.m_mule,camel=rigs.m_camel,horse=rigs.horse;
    mule.act('idle',.25);
    r.ok(mule.ears.length===2&&mule.ears[0].rotation.x<-.3&&Math.abs(mule.ears[1].rotation.x)<.01,'the mule turns its ears independently');
    camel.act('trot',.25);horse.act('trot',.25);
    const lifted=R=>R.feet.map(f=>f.y>1?1:0).join('');
    r.ok(lifted(camel)==='0101'&&lifted(horse)==='1001'&&Math.abs(camel.hip.rotation.z)>.06,'a camel paces on lateral pairs and a horse trots on diagonals');
    const motion={kind:BEASTS3D.horse,dir:Math.PI-.01,bank:0,pace:0,load:0,v:75};
    A.balance(motion,-Math.PI+.01,.02,false);
    r.ok(motion.bank>0&&motion.bank<.02&&motion.load>0,'the rider follows the short turn across north and leans into a start');
    for(let i=0;i<20;i++)A.balance(motion,motion.dir+.08,.03,false);
    const bank=motion.bank;
    M.begin(1);
    A.ride(kn,0,0,0,0,1,0,'run',.32,0,'seat',.32,0,0,0,motion);
    const a=M.data,j=M.j,m=j-UNIT_AT.size;
    r.ok(bank>.1&&bank<=BEAST3D.bank&&Math.abs(a[m+UNIT_AT.bank]-bank)<1e-6&&a[j+UNIT_AT.bank]>.09&&a[j+2]>1,'horse and rider bank together, with the seat over the inside of the turn');
    motion.v=0;A.balance(motion,motion.dir,.05,false);
    r.ok(motion.load<0&&motion.bank<bank,'braking shifts weight and releases the bank');
    A.balance(motion,motion.dir,.05,true);
    r.ok(!motion.load&&!motion.bank&&!motion.pace,'a teleport clears the previous stride response')
  }

  // ---- the beasts: every kind and breed there is, its picture's own coats, its way of going down
  {const types=Object.keys(ST).filter(k=>ST[k].beast&&!ST[k].wild&&!wildKind(k)),lost=[],same=[],ways=[],card=[];
    for(const k of types){const L=[0,1,2].map(v=>beastLook(k,1,v));if(!L.every(unitLooks)||!L.every(l=>M.store.body(l,0))){lost.push(k);continue}
      if(new Set(L.map(l=>JSON.stringify(l))).size<2)same.push(k);const R=S.body(L[0],0).stance.rig;
      for(const how of PX.BEAST_DEATHS[k]||[]){if(L[0].race?!['over','back','flung'].includes(how):!R.falls.includes(how))ways.push(k+' '+how)}
      // (as long as its picture, near enough, and as high)
      if(!L[0].race){R.act('idle',0);const v=skin(R,'idle',0),h=high(v),z=v.map(p=>p[2]),len=Math.max(...z)-Math.min(...z),F=PX._beastFit(k);if(F&&F.w&&(len>F.w*1.6||len<F.w*.45))card.push(k+' '+len.toFixed(0)+' of '+F.w)}}
    r.info('beasts '+types.join(', '));r.ok(types.length>15&&!lost.length,'every beast and monster has its model: '+(lost.join()||types.length));
    r.ok(!same.length,'in its picture\'s coats, one for each variant: '+(same.join()||'all'));r.ok(!ways.length,'and dies the ways its picture does: '+(ways.join()||'all'));r.ok(!card.length,'about as long as its picture: '+(card.join()||'all'));
    const a=beastLook('wolf',0,1),b=beastLook('wolf',1,1);r.ok(a===beastLook('wolf',0,1)&&a.band&&!b.band,'one of yours wears your band')}
  {const size=k=>high(skin(unitRig(beastLook(k,1,0),{bare:true,detail:1}),'idle',0));r.ok(size('alpha_wolf')>size('wolf')*1.15,'the alpha stands over his pack');
    M.begin(1);const put=(k,z)=>{M.put(beastLook(k,1,0),0,0,0,0,z,0,'idle',0,'idle',0);return M.k};r.ok(put('troll',1)>1.3,'a troll is a person half as big again')}
  // (on the wing: up there, its shadow on the ground under it; its breath up there)
  {const was=B;B={t:3};const u={id:4,type:'dragon',z:30,s:{breath:1},br:9,atkAt:null};FLIGHTS.set(u,{ph:'air',t:0});try{
    M.begin(1);const D=A.doing(u,BEASTS3D.dragon,null),fly=D.clip;A.wild(u,beastLook('dragon',1,0),0,30,0,1,0,true,D,0,0,0);const j=M.j,up=M.data[j+1],lift=M.data[j+19];u.br=3.4;
    r.ok(fly==='fly'&&up>30&&Math.abs(up-lift)<1e-3&&A.doing(u,BEASTS3D.dragon,null).clip==='flyfire','a dragon on the wing beats its wings over its shadow, and breathes from there: '+up.toFixed(1))}finally{B=was}
    const R=unitRig(beastLook('griffin',1,0),{bare:true,detail:1}),w=t=>{const v=skin(R,'fly',t).map(p=>p[0]);return Math.max(...v)-Math.min(...v)},t=[0,.25,.5,.75].map(w);r.ok(Math.max(...t)>Math.min(...t)+2,'its wings beat')}

  // ---- what tells a kind stays on its plain body; a slime is round
  {const has=(k,c)=>[1,2].map(d=>{const R=unitRig(beastLook(k,1,0),{bare:true,detail:d}),q=new T.Color(c);let n=0;for(let i=0;i<R.colors.length;i+=9)if(Math.abs(R.colors[i]-q.r)+Math.abs(R.colors[i+1]-q.g)+Math.abs(R.colors[i+2]-q.b)<.01)n++;return n}),
      M3=[['tiger',BEASTS3D.tiger.stripes.c],['spider',BEASTS3D.spider.mark[0]],['wyrm',BEASTS3D.wyrm.dark],['wyrm',BEASTS3D.wyrm.belly],['strider','#3a2a2a']].map(([k,c])=>[k,...has(k,c)]);
    r.ok(M3.every(m=>m[1]>0&&m[2]>0),'far off a tiger keeps its stripes, a spider its mark, a wyrm its spines and pale belly: '+M3.map(m=>m.join(' ')).join(', '))}
  {const R=unitRig(beastLook('slime',1,0),{bare:true,detail:1}),n=[...R.soft.values()].flat();r.ok(R.soft.size===R.points.length/9&&n.every(v=>Math.abs(Math.hypot(...v)-1)<.01&&v[1]>0),'a slime\'s corners each face their own way, all of them up a little: '+R.soft.size)}

  // ---- the wild game and the livestock (more bodies than a store holds at once: those before long unseen)
  S.clock+=Q.keep*2;
  {const ids=Object.keys(CRITTERS),bad=[],off=[];
    for(const id of ids){const k=wildKindOf(id),L=[0,1,2].map(v=>beastLook(k,1,v));if(!k||!L.every(l=>l&&M.store.body(l,0))){bad.push(id);continue}
      const v=skin(unitRig(L[0],{bare:true,detail:1}),'idle',0),z=v.map(p=>p[2]),len=Math.max(...z)-Math.min(...z),h=high(v),[w0,h0]=artBox(beastSprite(k,1,0,0));if(len>w0*1.25||len<w0*.7||h>h0*1.3||h<h0*.7)off.push(id+' '+len.toFixed(0)+'x'+h.toFixed(0)+' of '+w0+'x'+h0)}
    r.ok(!bad.length,'every kind of game and livestock has its model: '+(bad.join()||ids.length));r.ok(!off.length,'as long and as high as its picture: '+(off.join()||'all'));
    const reach=ids.map(wildKindOf).filter(k=>BEASTS3D[k].fore).map(k=>{const R=unitRig(beastLook(k,1,0),{bare:true,detail:1}),n=R.bones.indexOf(R.head);return[k,low(skin(R,'graze',0).filter((p,i)=>R.joints[i*4]===n))]}).filter(([,y])=>y>3.2||y<-1);r.ok(!reach.length,'grazing, its mouth is at the grass: '+(reach.map(q=>q[0]+' '+q[1].toFixed(1)).join()||'all'))}
  {const tape=ctx.__tape,now=World3D.now,who={h:.4},a=critterArt('deer',0,0);ctx.__tape={units:M};World3D.now={x:0,y:0,up:2,footX:10,footZ:4};try{
    M.begin(1);const put=(q,face=1)=>critterModel(who,'deer',0,q,0,face,a,0,0,0,0),go=put({go:true,how:'run',up:3}),j=M.j,up=M.data[j+1],lift=M.data[j+19];
    r.ok(go&&M.n===1&&up>4&&Math.abs(up-2-lift)<1e-3,'a deer on the map leaps over its shadow: '+up.toFixed(1));
    Q.beasts=false;BEAST_LOOKS.clear();const card=put({go:false});Q.beasts=true;BEAST_LOOKS.clear();r.ok(!card,'the beasts\' switch off, it is its picture');
    let t=1e6;const keep=performance.now;performance.now=()=>t;try{const turn=face=>{for(let i=0;i<120;i++){t+=16;put({go:false,how:'graze'},face)}return Math.cos(A.going.get(who).d)};const l=turn(-1),q=turn(1),s=A.going.get(who);r.ok(l<-.2&&q>.2&&s.low===1,'standing it turns to the side it looks to, and its head goes down to graze')}finally{performance.now=keep}
    r.ok(penBeast(P,2)===penBeast(P,2)&&penBeast(P,1)!==penBeast(P,2),'a pasture\'s animals each keep their going')}finally{ctx.__tape=tape;World3D.now=now}}

  {const old=B,u={id:32,x:0,y:0,run:60,vel:68,spdNow:68,s:{mounted:true,charge:true,spd:68},tgt:{x:27,y:0,hp:2}};
    const lance={...kn,weapon:'lance'},pose=(L,clip,twist=0)=>{const p={clip,twist,t:.35};MountedCombat3D.select(p,u,L,0,true);return p};
    B={t:2};try{
      const ready=pose(lance,'seat');u.tgt.x=-27;
      r.ok(ready.clip==='saddle:couch'&&ready.t===1&&pose(lance,'seat').clip==='seat'&&u.run===60,'lower a lance only towards a live target ahead without spending the run');
      const R=S.body(lance,0).stance.rig,point=t=>{R.act(ready.clip,t);R.straddle();R.hip.updateMatrixWorld(true);return R.grip.matrixWorld.elements.slice(4,7)};
      const start=point(0),end=point(1);
      r.ok(start[1]>.9&&end[2]>.95&&Math.abs(end[1])<.15&&R.body.rotation.x>.25,'a lance goes from upright to level as the rider crouches');
      const blade={...kn,weapon:'sword'};u.atkAt=B.t;
      const a=pose(blade,'atk:slash',-.7),b=pose(blade,'atk:slash',.7);u.atkAt=++B.t;
      r.ok(a.clip==='saddle:left'&&a.clip===b.clip&&pose(blade,'atk:slash',.7).clip==='saddle:right','a cut stays on one side until the next swing');
      r.ok(['axe','hammer','spear'].map(weapon=>pose({...kn,weapon},'atk:slash').clip).join()==='saddle:chop,saddle:heavy,saddle:thrust'&&pose(blade,'atk:bash').clip==='atk:bash','distinct mounted blows keep the shield bash');
      const fire=pose(hb,'aim',.8);u.defAt=B.t;u.defK='parry';Defence.bearing.set(u,-.7);
      r.ok(Math.abs(pose(kn,'block:high').twist+.7)<1e-6&&fire.twist===.8&&fire.clip==='aim','guard towards the attacker and shoot across the saddle');
      const brace=pose(kn,'parry:low+');
      r.ok(Math.abs(brace.twist+.7)<1e-6&&brace.recoil>0&&pose(kn,'parry:low').recoil===0,'only a heavy parry rocks the saddle');
      MountedCombat3D.impact(u,1);B.t+=.12;
      const hit=pose(lance,'atk:pike');B.t+=1;
      r.ok(hit.recoil>.65&&hit.clip==='saddle:couch'&&!pose(lance,'seat').recoil,'only a landed charge jolts the mount and the recoil expires');
      const fall=q=>{M.begin(1);A.falls(u,kn,{fall:'back',ride:'clear'},q,0,0,0,1,0);return M.data.slice(M.j,M.j+UNIT_AT.size)};
      const up=fall(0),air=fall(.45),ground=fall(1);
      r.ok(Math.abs(up[1]-BEASTS3D[mountKind(kn)].seat[0])<.01&&air[1]>3&&Math.abs(air[2])>2&&ground[1]<.01&&ground[19]<.01,'the rider leaves saddle height, travels sideways and lands beside the horse');
      const stance=S.body(kn,0).stance;
      const clips=['saddle:left','saddle:right','saddle:chop','saddle:heavy','saddle:thrust','saddle:tilt','unseat:side','rise:side','mount:left','mount:right'];
      const at=clips.map(c=>S.pose(stance,c,.4)),n=S.nPose;
      r.ok(clips.every((c,i)=>S.pose(stance,c,.4)===at[i])&&n===S.nPose,'mounted attacks and falls reuse the same baked frames')
    }finally{B=old}
  }

  {const old=B,u={id:41,team:0,v:0,x:10,y:20,dir:0,face:1,hp:4,type:'hum_knight',s:{mounted:false,spd:36},look:kn,afoot:true,horse:{look:kn},down:DISMOUNT.stun,downFor:DISMOUNT.stun};
    B={t:1};try{
      Dismount.drop(u,Math.PI/2);
      const sample=elapsed=>{
        u.down=DISMOUNT.stun-elapsed;B.t=1+elapsed;M.begin(1);
        if(!M.down(u)||M.n!==1)throw Error('expected just the rider');
        return M.data.slice(M.j,M.j+UNIT_AT.size)
      };
      const start=sample(0),half=sample(DISMOUNT.fall*.5),land=sample(DISMOUNT.fall),rise=sample(DISMOUNT.stun-.001);
      r.ok(Math.abs(start[1]-BEASTS3D[mountKind(kn)].seat[0])<.01&&half[1]<start[1]&&half[1]>0&&half[19]===half[1],'live rider falls from saddle height with the shadow at ground level');
      r.ok(land[1]===0&&land[2]>u.y+4&&Math.hypot(rise[0]-u.x,rise[2]-u.y)<.01&&rise[1]===0,'side impact lands sideways and the rider gets up on foot without rising to the saddle');
      const R=S.body(footLook(kn),0).stance.rig;
      const joints=(clip,t)=>{
        R.act(clip,t);R.hip.updateMatrixWorld(true);
        return [R.head,...R.legs.map(l=>l.shin),...R.legs.map(l=>l.foot)].map(b=>b.matrixWorld.elements[13])
      };
      const left=joints('unseat:side',1),right=joints('unseat:side~',1);
      r.ok(left[1]<left[2]&&right[1]>right[2]&&half[1]>start[1]*.7,'gravity accelerates the drop and opposite hits land on opposite sides');
      const ways=['face','back','side','side~'];
      r.ok(ways.every(w=>{
        const end=joints('unseat:'+w,1),begin=joints('rise:'+w,0),knee=joints('rise:'+w,.54),up=joints('rise:'+w,1);
        return end.every((v,i)=>Math.abs(v-begin[i])<.001)&&knee[1]<knee[2]-1&&knee[0]>end[0]&&up[0]>knee[0]&&knee[3]>0&&knee[4]>0
      }),'each landing leads continuously into a one-knee recovery with both boots above ground');
      u.down=DISMOUNT.rise/2;
      r.ok(Beasts3D.unseated(u,0).clip==='rise:side'&&Beasts3D.unseated(u,0,1).clip==='unseat:side','only living riders get up');
      const body={x:u.x,y:u.y,face:1,sp:corpseOf(u)};u.hp=0;DEATH_OF.set(body,u);
      M.begin(1);const ok=M.falls(body,.2,u.x,0,u.y),lift=M.data[M.j+1];
      r.ok(ok&&M.n===1&&lift>0&&M.falls(body,1,u.x,0,u.y)&&M.n===2&&M.data[M.j+1]===0,'a fallen rider has one body while the live mount is drawn separately')
    }finally{B=old}
  }
  // ---- struck, down and dead
  S.clock+=Q.keep*2;
  {const c={x:0,y:0,face:1};M.begin(1);r.ok(A.falls({id:3},kn,{fall:'back',ride:'clear'},1,0,0,0,1,0)&&M.n===2,'a rider and his mount fall together');
    const a=M.data,d=Math.hypot(a[0]-a[UNIT_AT.size],a[2]-a[UNIT_AT.size+2]);r.ok(d>5&&d<14&&a[UNIT_AT.size+1]<2,'he beside it on the ground: '+d.toFixed(1)+' off')}
  {M.begin(1);const was=B;B={t:1};try{r.ok(A.down({id:5},kn,0,0,0,1,0,{t:1})&&M.data[M.j+1]>BEASTS3D.horse.seat[0],'knocked back, he keeps the saddle as his horse rears')}finally{B=was}}
  // (struck, or thrown back on its feet: beastrig3d.js BEAST_HURT, beast3d.js takes; the owner, 2026-12-22)
  {const off=[],ways=Object.keys(BEAST_HURT.ways),mid=a=>{let x=0,z=0;for(const p of a){x+=p[0];z+=p[2]}return[x/a.length,z/a.length]};
    for(const k of kinds){const R=rigs[k];for(const c of ['hit','reel'])for(const w of ways){
      const n=c+':'+w,a=skin(R,n,0),m=skin(R,n,BEAST_HURT[c].peak),b=skin(R,n,1),[wx,wz]=BEAST_HURT.ways[w],[ax,az]=mid(a),[mx,mz]=mid(m),d=(mx-ax)*wx+(mz-az)*wz;
      if(a.some((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1],p[2]-b[i][2])>1e-6))off.push(k+' '+n+' ends off');
      if(!(d>.03))off.push(k+' '+n+' goes '+d.toFixed(2));if(!m.every(p=>p.every(Number.isFinite)))off.push(k+' '+n+' unsound')}}
    r.ok(!off.length,'struck or thrown back, every kind goes the way the blow went and ends as it began: '+(off.slice(0,8).join()||kinds.length+' kinds'));
    const R=rigs.horse,far=(c,t)=>{const a=skin(R,c,0),b=skin(R,c,t);return Math.max(...a.map((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1],p[2]-b[i][2])))},feet=c=>{R.act(c,BEAST_HURT[c.split(':')[0]].peak);R.hip.updateMatrixWorld(true);return R.legs.map(l=>l.low.matrixWorld.elements[13])},
      st=(R.act('hit:front',0),R.hip.updateMatrixWorld(true),R.legs.map(l=>l.low.matrixWorld.elements[13])),hf=feet('hit:front'),rf=feet('reel:front'),rb=feet('reel:back');
    r.ok(far('reel:front',BEAST_HURT.reel.peak)>far('hit:front',BEAST_HURT.hit.peak)*1.4,'thrown back is more than struck');
    r.ok(hf.every((y,i)=>Math.abs(y-st[i])<.35)&&rf[0]>st[0]+1&&rf[1]>st[1]+.5&&Math.abs(rf[2]-st[2])<.5&&rb[2]>st[2]+1&&rb[2]>rb[3]+.5&&Math.abs(rb[0]-st[0])<.5,'struck, its feet stay where they stand; thrown hard from the front its forefeet leave the ground, from behind a hind foot kicks up: '+[st,hf,rf,rb].map(v=>v.map(y=>y.toFixed(2)).join('/')).join(' '));
    r.ok(BEAST_CLIPS.hit[0]<=10&&BEAST_CLIPS.reel[0]<=10&&!BEAST_CLIPS.hit[1]&&!BEAST_CLIPS.reel[1],'a few pictures each, played once');
    const h=(kind,way,t=.5)=>({kind,way,t,clip:UNIT_HURT.clips[kind][way]}),g=(...a)=>{const G=A.takes(...a);return G&&G.clip+'@'+G.t};
    r.ok(g(h('hit','left'),false)==='hit:left@0.5'&&g(h('hit','left'),true)===null&&g(h('reel','back'),true)==='reel:back@0.5'&&g(null,false)===null,'struck standing, or thrown back, it takes it in a stance of its own; struck at a run it keeps its stride');
    r.ok(g(h('reel','front'),false,{lean:-STAGGER.reel.lean/2})==='rear@0.5'&&g(h('reel','left'),false,{lean:.1})==='reel:left@0.5','a mount thrown from the front rears; from a side it is swayed');
    r.ok(A.jolt(h('hit','front'),true)<0&&Math.abs(A.jolt(h('hit','back'),true)-BEAST3D.flinch)<1e-9&&A.jolt(h('hit','front'),false)===0&&A.jolt(h('reel','front'),true)===0&&A.jolt(null,true)===0,'at a run all of it pitches from the blow, BEAST3D.flinch at most');
    const D=(u,...a)=>{const G=A.doing({s:{},atkAt:null,...u},BEASTS3D.wolf,...a);return G&&G.clip+'@'+G.t};
    r.ok(D({stun:1},null,false)==='hit:front@'+BEAST_HURT.hit.peak&&D({stun:1},h('reel','left'),false)==='reel:left@0.5'&&D({},h('hit','back'),false)==='hit:back@0.5'&&D({},null,false)===null,'a beast stunned stands as one struck; thrown, that first; struck, that; else it goes or stands');
    const at=c=>{M.begin(1);A.ride(kn,0,0,0,0,1,.7,c,BEAST_HURT.reel.peak,0,'seat',0);const j=M.j,a=M.data,m=j-UNIT_AT.size;return[a[j]-a[m],a[j+2]-a[m+2]]},f=at('idle'),l=at('reel:left'),q=at('reel:right'),dl=[l[0]-f[0],l[1]-f[1]],dq=[q[0]-f[0],q[1]-f[1]];
    r.ok(Math.hypot(...dl)>.5&&dl[0]*dq[0]+dl[1]*dq[1]<0&&Math.abs(dl[0]*Math.cos(.7)+dl[1]*Math.sin(.7))<.3,'his mount swayed to a side, a rider goes with his saddle: '+[f,l,q].map(d=>d.map(v=>v.toFixed(2)).join('/')).join(' '))}

  // ---- on the map after its fight (world/carcasses.js): the body that fell, rotting, then its bones; the same after a load
  {const tape=ctx.__tape,now=World3D.now;ctx.__tape={m:[1,0,0,1,0,0]};World3D.now={footX:0,footZ:0,up:0};
    try{const lie=(o,st)=>{M.begin(1);return M.lain(o,o.lying(),st)?[...M.data.slice(M.j,M.j+UNIT_AT.size)]:null},mk=(type,o={})=>asCarcass({x:9,y:9,type,wild:null,mon:null,bst:!!ST[type].beast,face:1,items:[],day:0,...o});
      const w=mk('wolf',{as:{id:3,v:1,dir:2}}),f=lie(w,'fresh'),q=lie(w,'rot'),b=lie(w,'bones');
      r.ok(f&&q&&b&&!f[15]&&q[15]===UNIT_ROT&&f[8]===q[8]&&f[6]===q[6]&&b[6]!==f[6]&&b[4]===f[4],'a carcass lies as the model that fell, then rots, then is bones, the same way round');
      const l=asCarcass(JSON.parse(JSON.stringify({...w}))),g=lie(l,'fresh');r.ok(g&&g.every((v,i)=>Math.abs(v-f[i])<1e-6),'and lies as it did after a load');
      const boss=lie(mk('alpha_wolf',{as:{id:3,v:0,dir:2,bossK:1.5,tint:[232,236,244,.38]}}),'fresh'),al=lie(mk('alpha_wolf',{as:{id:3,v:0,dir:2}}),'fresh');r.ok(boss&&al&&Math.abs(boss[3]/al[3]-1.5)<1e-6&&boss[15]&&!al[15],'a boss dead is as big as he was, in his own coat');
      const man=lie(mk('hum_guard'),'fresh'),mb=lie(mk('hum_guard'),'bones');r.ok(man&&mb&&mb[6]!==b[6],'a fallen man lies as a model too, his bones a man\'s');
      r.ok(asCarcass({x:0,y:0,cache:true,day:0,items:[]}).lying()===null,'a pile of spoils is no body')}finally{ctx.__tape=tape;World3D.now=now}
    // (its feet's place toward you, of its middle's: the shader's turn, z sin - x cos)
    const feet=d=>{const R=rigs.wolf,a=skin(R,Beasts3D.fall('side',d),1),i=R.legs.map(l=>l.low.userData.i),L=a.filter((p,n)=>i.includes(R.joints[n*4]));return L.reduce((n,p)=>n+p[2]*Math.sin(d)-p[0]*Math.cos(d),0)/L.length};
    const at=[.4,-.4,Math.PI-.4,Math.PI+.4].map(feet);r.ok(at.every(v=>v<-2),'dead on its side, its back is to you and its legs away: '+at.map(v=>v.toFixed(1)));
    const bone=d=>{const R=new BoneRig3D(BoneRig3D.look(true,d),{bare:true}),P=R.points;let n=0,m=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i])>7){n+=P[i+2]*Math.sin(d)-P[i]*Math.cos(d);m++}return n/m};
    r.ok([.4,Math.PI-.4].every(d=>bone(d)<-2),'its bones the same')}

  // ---- the off switches, and what it all costs
  Q.mounts=false;M.begin(1);const none=!unitLooks(kn)&&!M.put(kn,0,0,0,0,1,0,'idle',0,'idle',0)&&M.n===0,foot=M.put(unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who,0,0,0,0,1,0,'idle',0,'idle',0);Q.mounts=true;
  r.ok(none&&foot,'WORLD3D.units.mounts false: riders are pictures again, men on foot still stand');
  BEAST_LOOKS.clear();Q.beasts=false;r.ok(!beastLook('wolf',1,0)&&unitLooks(kn),'WORLD3D.units.beasts false: the beasts are, the riders not');Q.beasts=true;BEAST_LOOKS.clear();
  M.begin(1);for(let i=0;i<40;i++)A.ride(mine[i%mine.length][1],0,i%10*8-36,0,-(i/10|0)*9,1,i,'trot',i/7,0,'seat',0);M.end();
  r.ok(M.n===80&&scene.children.filter(m=>m.visible&&m.isMesh&&m.material.type!=='ShaderMaterial').length===1,'40 riders are 80 bodies in the men\'s one draw');
  const px=new Uint8Array(160*96*4),shot=()=>{gl.render(scene,cam);const g=gl.getContext();g.readPixels(0,0,160,96,g.RGBA,g.UNSIGNED_BYTE,px);let n=0;for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]>30)n++;return n};
  gl.setClearColor(0,1);const some=shot();M.begin(1);M.end();r.ok(some>1500&&shot()===0,'and they are drawn: '+some+' px');
  gl.dispose()
}
