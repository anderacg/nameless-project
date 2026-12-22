'use strict';

// The bind pose faces +Z. Rigid weights keep the facets of each piece of armour intact.
class HeroRig3D{
  constructor(L,torch){
    this.tint=new THREE.Color();this.points=[];this.colors=[];this.joints=[];this.bones=[];
    const hip=this.hip=this.joint(null,0,8.2,0);
    const body=this.body=this.joint(hip,0,8.7,0);
    this.head=this.joint(body,0,13.75,.08);
    this.cloak=this.joint(body,0,13,-1.05);
    this.hem=this.joint(this.cloak,0,7.4,-1.66);
    this.arms=[];this.legs=[];
    this.coat(L);this.face(L);
    for(const s of [-1,1])this.limbs(L,s);
    this.weapon=L.weapon;
    this.equip(L,torch);
    const T=THREE,g=this.geo=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.joints,4));
    const weights=new Float32Array(this.joints.length);
    for(let i=0;i<weights.length;i+=4)weights[i]=1;
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    g.computeVertexNormals();
    this.points=this.colors=this.joints=null
  }
  joint(parent,x,y,z){
    const b=new THREE.Bone(),p=parent?.userData;
    b.position.set(x-(p?.x||0),y-(p?.y||0),z-(p?.z||0));
    b.userData={x,y,z,i:this.bones.length};this.bones.push(b);parent?.add(b);
    return b
  }
  tri(b,c,a,d,e){
    const p=this.tint.set(c);
    this.points.push(...a,...d,...e);
    for(let i=0;i<3;i++){this.colors.push(p.r,p.g,p.b);this.joints.push(b.userData.i,0,0,0)}
  }
  // Horizontal rings from bottom to top, with clipped corners for cloth and metal.
  form(b,c,rows,cut=.43){
    let last;
    for(const [y,w,d,x=0,z=0] of rows){
      const a=w/2,h=d/2,t=1-cut;
      const r=(cut?[[t,1],[1,t],[1,-t],[t,-1],[-t,-1],[-1,-t],[-1,t],[-t,1]]:[[1,1],[1,-1],[-1,-1],[-1,1]]).map(([u,v])=>[x+a*u,y,z+h*v]);
      if(last)for(let i=0;i<r.length;i++){
        const j=(i+1)%r.length;
        this.tri(b,c,last[i],last[j],r[i]);this.tri(b,c,last[j],r[j],r[i])
      }
      if(!last||y===rows.at(-1)[0])for(let i=2;i<r.length;i++)this.tri(b,c,r[0],r[last?i-1:i],r[last?i:i-1]);
      last=r
    }
  }
  box(b,c,x,y,z,w,h,d){this.form(b,c,[[y-h/2,w,d,x,z],[y+h/2,w,d,x,z]],0)}
  coat(L){
    const b=this.body,A=pal(L.outer),g='#e9b950',C=pal(L.cloth?.cloth||'#921f30'),trim=L.cloth?.hem||g;
    this.form(this.hip,A[2],[[6.67,3.58,2.66],[8.19,3.03,2.19],[9.06,2.78,1.97]]);
    this.form(b,A[1],[[8.46,2.91,2.07],[9.46,2.78,2.04],[11.88,3.87,2.63],[12.83,3.75,2.24],[13.29,1.81,1.8]]);
    this.form(b,'#38212a',[[8.63,3.12,2.28],[9.23,3,2.21]]);
    this.box(b,L.beltC||g,0,8.93,1.16,.88,.61,.17);
    this.box(b,'#563521',0,8.93,1.26,.48,.31,.09);
    const strap=this.joint(b,0,10.91,1.23);
    this.strap=strap;
    this.box(strap,'#824123',0,10.91,1.23,.45,4.64,.19);
    this.box(strap,g,0,11.24,1.36,.58,.32,.13);
    this.form(b,pal(L.skin)[2],[[12.98,1.36,1.37],[14.13,1.11,1.29,0,.12]]);
    this.form(b,C[1],[[12.29,2.98,2.48],[12.95,3.73,2.61],[13.51,1.89,1.91]]);
    this.form(b,C[0],[[13.01,3.35,2.56],[13.28,2.73,2.31]]);
    for(const s of [-1,1])this.box(b,g,s*1.14,12.68,1.21,.42,.43,.26);
    for(const i of [-2,-1,0,1,2]){
      const x=i*1.01,z=Math.abs(i)*.13+(i%2?-.21:0),y=2.29+.23*Math.abs(i);
      const c=C[i%2?2:1];
      this.form(this.cloak,c,[[7.15,1.16,.36,x,-1.72+z],[13.08,.86,.44,i*.75,-1.01+z]],0);
      this.form(this.hem,c,[[y,1.36,.36,x*1.22,-2.32+z],[7.58,1.15,.39,x,-1.68+z]],0);
      this.box(this.hem,trim,x*1.22,y+.27,-2.29+z,1.34,.24,.42)
    }
  }
  face(L){
    const b=this.head,S=pal(L.skin),H=pal(L.hair),M=pal(L.helmC||'iron');
    const closed=/great|closed|full/i.test(L.helm);
    this.form(b,S[1],[[13.71,1.21,1.45,0,.27],[14.34,1.88,1.93,0,.13],[15.59,1.92,1.96]]);
    for(const s of [-1,1]){
      this.form(b,S[2],[[14.38,.26,.32,s*.94],[14.81,.37,.42,s*.96],[L.ears?15.39:14.99,.14,.23,s*(L.ears?1.48:1.02),-.09]],0);
      if(L.tusk&&!closed)this.form(b,'#ffe3ad',[[14.02,.25,.22,s*.41,1.08],[14.46,.06,.08,s*.48,1.21]],0)
    }
    if(L.beard&&!closed){
      const c=pal(L.beard);
      this.form(b,c[2],[[13.24,.61,.5,0,.98],[13.99,1.7,1.23,0,.64],[14.3,1.85,1.02,0,.68]]);
      this.box(b,c[1],0,13.85,1.22,.34,.73,.19)
    }
    if(!L.helm||L.helm==='bare'){
      this.form(b,S[1],[[14.39,.34,.33,0,1.12],[14.87,.21,.18,0,1.02]],0);
      if(L.hairStyle==='bald'){
        this.form(b,S[1],[[15.29,1.97,2.16],[15.91,1.78,1.94],[16.15,1.17,1.29]]);
        return
      }
      if(L.hairStyle==='cropBun')this.form(b,H[1],[[15.16,.8,.69,0,-1.05],[15.8,1.09,1.19,0,-1.22],[16.47,.73,.89,0,-1.1]]);
      if(L.hairStyle==='cropLong'||L.hairStyle==='cropMid'){
        const h=L.hairStyle==='cropLong'?12.28:13.61;
        this.form(b,H[2],[[h,1.75,.73,0,-1.18],[15.02,2.05,.99,0,-.84]]);
        this.box(b,H[1],-.24,(15+h)/2,-1.47,.53,15-h,.26)
      }
      this.form(b,H[1],[[14.99,2.17,2.33,0,-.07],[15.8,2.24,2.47,0,-.08],[16.27,1.51,1.81,-.09,-.16]]);
      this.form(b,H[2],[[13.96,1.58,.87,0,-.63],[15.38,2.17,1.39,0,-.52]]);
      for(const s of [-1,1]){
        this.box(b,H[2],s*.88,14.96,.66,.31,.93,.42);
        this.box(b,H[0],s*.55,15.92,.27,.59,.36,1.34);
        this.box(b,H[2],s*.68,15.24,-.89,.32,1.09,.32)
      }
      this.form(b,H[1],[[14.79,.32,.26,-.45,1.03],[15.76,1.29,.91,-.16,.77],[16.32,.93,1.4,.14,.19]],0);
      return
    }
    const hood=L.helm==='hood',w=L.helm==='kettle'?3.35:2.59;
    this.form(b,M[1],[[14.93,2.35,2.44],[15.72,2.33,2.47],[16.39,1.48,1.81],[16.54,.68,.97]]);
    this.form(b,M[2],[[13.73,2.07,1.54,0,-.38],[15.32,2.32,1.87,0,-.29]]);
    this.form(b,M[0],[[14.91,w,w*1.02],[15.18,2.46,2.56]]);
    for(const s of [-1,1])this.box(b,M[2],s*.91,14.42,.62,.42,1.12,.76);
    if(!hood)this.box(b,M[0],0,14.73,1.16,.2,1.04,.22);
    if(closed){
      this.box(b,'#161a27',0,14.69,1.1,1.81,.36,.28);
      this.form(b,M[1],[[13.58,1.53,.86,0,.76],[14.55,2,.88,0,.9]])
    }
  }
  limbs(L,s){
    const x=s*.85,a=s*2.08,A=pal(L.outer),M=pal(L.armor==='plate'?L.outer:'iron');
    const thigh=this.joint(this.hip,x,this.hip.userData.y,0),shin=this.joint(thigh,x,4.35,0),foot=this.joint(shin,x,.74,0);
    this.legs.push({s,thigh,shin,foot});
    this.form(thigh,pal(L.legsC||L.legs)[1],[[3.92,1.09,1.22,x],[6.21,1.46,1.74,x],[8.39,1.56,1.93,x]]);
    const boot=pal(L.feetC||'leather');
    this.form(shin,boot[1],[[.44,.97,1.05,x],[2.91,1.23,1.41,x,-.08],[4.49,1.04,1.22,x]]);
    this.form(shin,boot[0],[[3.43,1.24,1.48,x],[3.82,1.31,1.52,x]]);
    this.form(foot,boot[2],[[0,1.19,2.24,x,.46],[.45,1.21,2.26,x,.46],[.91,.99,1.16,x]]);
    const upper=this.joint(this.body,a,12.64,0),elbow=this.joint(upper,a,9.66,0),hand=this.joint(elbow,a,6.84,0);
    this.arms.push({s,upper,elbow,hand});
    this.form(upper,A[2],[[9.29,1,1.12,a],[11.67,1.24,1.42,a],[12.82,1.34,1.61,a]]);
    this.form(upper,M[1],[[11.54,1.57,1.99,a],[12.64,1.62,2.11,a],[13.26,.94,1.49,a-s*.25]]);
    this.form(upper,M[0],[[11.52,1.64,2.07,a],[11.81,1.66,2.09,a]]);
    this.form(elbow,A[3],[[6.97,.88,.99,a],[8.97,1.08,1.21,a],[9.91,1.01,1.09,a]]);
    this.form(elbow,'#cf9139',[[7.36,1,1.14,a],[7.65,1.05,1.18,a]]);
    this.form(hand,pal(L.handsC||'leather')[1],[[6.21,.84,1.01,a],[6.59,1.07,1.18,a],[7.31,.98,1,a]]);
    if(s<0)this.grip=this.joint(hand,a,hand.userData.y,0)
  }
  equip(L,torch){
    const b=this.grip,{x,y}=b.userData,g='#dfaa4e',oak='#834526',steel='#aec6d7',edge='#edfaff',w=L.weapon;
    const bar=(c,h,l,d=.35)=>this.box(b,c,x,y+h,0,d,l,d);
    this.shield=L.offShield||L.shield;
    if(this.shield){
      const a=this.guard=this.joint(this.arms[1].hand,-x,y,0),C=pal(this.shield);
      this.form(a,g,[[y-3.15,.57,.39,-x,.84],[y-1.01,3.79,.44,-x,.84],[y+2.34,4.16,.43,-x,.84]]);
      this.form(a,C[1],[[y-2.68,.49,.29,-x,1.05],[y-.91,3.36,.33,-x,1.1],[y+2.08,3.71,.33,-x,1.1]]);
      this.box(a,g,-x,y+.13,1.3,.36,3.85,.14);this.box(a,g,-x,y+.88,1.3,3.67,.36,.14)
    }
    if(torch){
      const h=this.flame=this.joint(this.arms[1].hand,-x,y+4,0);
      this.box(h,oak,-x,y+1.61,0,.34,4.44,.34);
      this.form(h,'#442028',[[y+3,.54,.54,-x],[y+4,.91,.91,-x]])
    }
    if(!w)return;
    if(w==='bow'||w==='xbow'){
      this.bow=true;
      for(const s of [-1,1]){
        this.form(b,oak,[[y+s*2.1,.4,.45,x,-.45],[y,.57,.48,x]].sort((a,b)=>a[0]-b[0]),0);
        this.form(b,g,[[y+s*3.55,.24,.31,x,-1.66],[y+s*2.1,.4,.48,x,-.45]].sort((a,b)=>a[0]-b[0]),0)
      }
      this.box(b,'#cfb599',x,y,-1.66,.1,7.1,.1);
      if(w==='xbow')this.box(b,oak,x,y,-.57,.52,.62,5.2);
      return
    }
    if(w==='staff'||/^(spear|pike|javelin|lance)$/.test(w)){
      this.pole=true;
      const h=w==='staff'?6.7:w==='pike'?10.2:8.2;
      bar(oak,(h-4.8)/2,h+4.8,.42);bar(g,h-.1,.69,.65);
      this.form(b,w==='staff'?'#8cf1eb':edge,[[y+h,.38,.47,x],[y+h+.81,w==='staff'?1.53:1.07,.73,x],[y+h+2.54,.12,.1,x]],0);
      return
    }
    const n=({dagger:2.98,great:9.6,bigaxe:7.2,hammer:5.35})[w]||6.52;
    if(/axe|hammer/.test(w)){
      bar(oak,n/2-.62,n+1.85,.42);
      this.box(b,steel,x,y+n,0,.94,1.28,w==='hammer'?3.23:1.54);
      if(w!=='hammer')this.form(b,edge,[[y+n-1.34,.27,.43,x,1.52],[y+n-.1,.64,1.89,x,1.14],[y+n+.79,.34,1.72,x,1.09]],0);
      return
    }
    bar('#3e2622',0,1.99,.31);bar(g,-1.04,.39,.51);
    this.box(b,g,x,y+.83,0,2.1,.32,.41);
    this.form(b,steel,[[y+.96,.68,.28,x],[y+n,.45,.19,x],[y+n+1.24,.06,.06,x]],0);
    this.form(b,edge,[[y+.98,.19,.3,x-.25],[y+n,.13,.21,x-.16],[y+n+1.24,.05,.07,x]],0)
  }
  pose(p){
    const {phase,time,move,run,attack,style,block,hit,draw}=p;
    const wave=Math.sin(phase)*move,lift=Math.cos(phase)*move,breath=Math.sin(time*2.7),st=attack>0?Math.sin(attack*Math.PI):0;
    const thrust=style==='thrust'||this.pole,high=style==='overhead';
    const cut=st&&!thrust&&!high&&!this.bow?Math.sin(attack*2*Math.PI):0;
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle;
    const stride=Math.asin((2.02+.77*run)*wave/leg);
    this.hip.position.y=ankle+leg*Math.cos(stride);
    this.body.position.y=.5+.08*breath-.24*block-.18*st;
    this.body.rotation.set(.035+.16*run+.17*st-.31*hit+.06*block,-.17*wave-.77*cut,.04*wave-.08*hit);
    this.strap.rotation.set(.07,0,-.68);
    this.head.rotation.set(-.08-.1*run+.18*hit,-this.body.rotation.y*.76+.1*Math.sin(time*1.29)*(1-move),0);
    this.cloak.rotation.x=.053+.15*move+.07*run+.04*st+.028*breath;
    this.hem.rotation.x=.045+.08*move+.07*wave+.037*Math.cos(time*3.1);
    this.hem.rotation.z=.09*wave;
    for(const {s,thigh,shin,foot} of this.legs){
      const bend=Math.max(0,s*lift)*(.71+.41*run),swing=s*stride;
      thigh.rotation.x=-swing-.54*bend;
      shin.rotation.x=bend;
      foot.rotation.x=swing-.46*bend;
      foot.rotation.y=s*(.12-.08*move);
      thigh.position.z=-s*st*.51
    }
    for(const {s,upper,elbow,hand} of this.arms){
      const right=s<0,guard=right?0:block;
      const reach=right&&!this.bow?st:0,aim=this.bow?Math.max(draw,attack>0?1-attack:0):0;
      upper.rotation.x=.265*s*wave*(1-aim)-reach*(high?1.86:1.06)-.84*guard-(right?1.33:.43)*aim;
      upper.rotation.z=s*(.063+.18*reach)-aim*(right?-.48:.71)-.42*guard;
      elbow.rotation.x=-.23-.23*run-.61*guard-.27*reach-(right?.04:1.05)*aim-(!right&&(this.shield||this.flame)?.52:0);
      hand.rotation.x=-elbow.rotation.x-upper.rotation.x;
      hand.rotation.z=-upper.rotation.z
    }
    if(this.guard){
      this.guard.rotation.y=.74-.69*block;
      this.guard.position.x=-block*.6
    }
    const blade=.36+.12*wave+(thrust?1.2*st:1.01*st-1.12*Math.sin(attack*2*Math.PI));
    const pitch=this.bow?.12:this.pole?.08+1.47*st:blade;
    this.grip.rotation.set(pitch,.7*cut,this.weapon==='xbow'?Math.PI/2:(this.bow||this.pole?.13:.46)*(1-st))
  }
}

// One rig per view. Only a change of equipment or appearance replaces its geometry.
class Hero3D{
  constructor(V,scene=V.scene,U=V.veilU){
    const T=THREE;
    this.scene=scene;
    this.mat=V.veiled(new T.MeshLambertMaterial({vertexColors:true}),U,true,true);
    this.hidden=new T.MeshBasicMaterial({color:new T.Color(...WORLD3D.xray.tint),depthWrite:false,depthFunc:T.GreaterDepth});
    this.point=new T.Vector3()
  }
  begin(){
    if(this.mesh)this.mesh.visible=false
  }
  dress(L,torch){
    const key=[L.race,L.skin,L.hair,L.hairStyle,L.beard,L.helm,L.helmC,L.outer,L.armor,L.legsC,L.feetC,L.handsC,L.beltC,L.cloth?.cloth,L.cloth?.hem,L.weapon,L.offShield,L.shield,torch].join('|');
    if(this.key===key)return;
    const T=THREE,r=new HeroRig3D(L,torch),mesh=new T.SkinnedMesh(r.geo,this.mat);
    mesh.add(r.hip);mesh.bind(new T.Skeleton(r.bones));mesh.frustumCulled=false;
    mesh.receiveShadow=true;mesh.renderOrder=1.7;
    // Draw the occluded silhouette after the scenery, before the solid body writes depth.
    const mark=new T.SkinnedMesh(r.geo,this.hidden);
    mark.bind(mesh.skeleton,mesh.bindMatrix);mark.frustumCulled=false;mark.renderOrder=1.6;mesh.add(mark);
    if(this.mesh){
      this.scene.remove(this.mesh);
      this.mesh.skeleton.dispose();this.mesh.geometry.dispose()
    }
    this.rig=r;this.mesh=mesh;this.key=key;this.scene.add(mesh)
  }
  place(L,x,y,z,k,dir,p,torch=false){
    this.dress(L,torch);
    const m=this.mesh;
    m.visible=true;m.position.set(x,y,z);
    m.scale.set(k*(L.race==='orc'?1.08:1),k*(L.short?.94:1),k);
    m.rotation.y=Math.PI/2-dir;
    this.mat.emissive.setScalar(p.hit*.69);
    this.rig.pose(p);
    return true
  }
  march(u,L,kit,dy){
    if(L.mount||kit.flag)return false;
    const W=World3D,n=W.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,m=marchWalks(u)?1:0;
    const torch=kit.torch>0;
    this.place(L,n.footX,n.up+dy,n.footZ,k,u.dir??marchFacing(P),{
      move:m,run:0,phase:(u.walk||0)*Math.PI/(2*WALK.foot*WALK.step),time:reducedMotion()?0:Time.t,
      hit:0,attack:0,block:0,draw:0
    },torch);
    if(torch){
      this.rig.flame.getWorldPosition(this.point);
      const {x,y,z}=this.point,M=MARCH_GEAR;
      W.fires.burn(x,y,z,u.id,kit.torch,k*.55);
      W.fires.light(x,y,z,u.id,M.light,Math.min(M.glow,M.band/kit.lit))
    }
    return true
  }
  fight(u,moved,pose,hit){
    const L=u.inMelee?sidearmLook(u):unitLook(u);
    if(L.mount||u.s.mounted)return false;
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1;
    const attack=u.atkAt==null?0:Math.max(0,Math.min(1,(B.t-u.atkAt)/ATK_ANIM));
    const block=B.blocking||pose===DEF_POSE||pose===DEF_LOW?1:0;
    const draw=u.shot?Math.min(1,u.shot.t/(u.shot.aim||1)):B.draw?Math.min(1,B.draw.t/DRAW_TIME):0;
    const dir=Number.isFinite(B.aim)?B.aim:u.face<0?Math.PI:0;
    const y=w?n.up:World3D.F3.up(u.x,u.y);
    return this.place(L,w?n.footX:u.x,y+(u.lifted&&w?0:(u.z||0)*k),w?n.footZ:u.y,k,dir,{
      move:moved?1:0,run:moved&&u.spdNow>u.s.spd*.75?1:0,phase:(u.walkPhase||0)*Math.PI/2,time:reducedMotion()?0:B.t,
      attack,style:u.atkLook||u.atkStyle,hit:hit?1:0,block,draw
    })
  }
}
