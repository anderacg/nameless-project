'use strict';

// The bind pose faces +Z. Rigid weights keep the facets of each piece of armour intact.
class HeroRig3D{
  constructor(L,torch){
    this.tint=new THREE.Color();this.points=[];this.colors=[];this.joints=[];this.bones=[];
    const hip=this.joint(null,0,6,0);
    this.hip=hip;
    const body=this.body=this.joint(hip,0,6.5,0);
    this.head=this.joint(body,0,11.5,.06);
    this.cloak=this.joint(body,0,10.6,-1.34);
    this.hem=this.joint(this.cloak,0,6,-2.02);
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
    this.form(this.hip,A[2],[[4.74,4.9,3.3],[6.65,3.93,2.75]]);
    this.form(b,A[1],[[6.2,3.92,2.7],[9.6,5.02,3.5],[10.66,4.18,2.87]]);
    this.form(b,'#38212a',[[6.18,4.29,3.11],[7,4.44,3.26]]);
    this.box(b,L.beltC||g,0,6.61,1.67,1.24,.86,.21);
    this.box(b,'#563521',0,6.61,1.81,.58,.37,.13);
    const strap=this.joint(b,0,8.54,1.69);
    this.box(strap,'#824123',0,8.54,1.69,.61,4.4,.24);
    this.box(strap,g,0,8.8,1.86,.79,.39,.16);
    this.strap=strap;
    this.form(b,C[1],[[9.98,4.4,3.31],[10.89,5.36,3.82],[11.53,3.36,2.94]]);
    this.form(b,C[0],[[10.86,5.31,3.87],[11.16,4.82,3.61]]);
    for(const s of [-1,1])this.box(b,g,s*1.51,10.45,1.75,.57,.63,.35);
    for(const i of [-2,-1,0,1,2]){
      const x=i*1.24,z=Math.abs(i)*.21+(i%2?-.28:0),y=1.45+.26*Math.abs(i);
      const c=C[i%2?2:1];
      this.form(this.cloak,c,[[5.68,1.46,.48,x,-2.2+z],[10.94,1.1,.51,i*.96,-1.59+z]],0);
      this.form(this.hem,c,[[y,1.63,.45,x*1.19,-2.97+z],[6.2,1.42,.51,x,-2.15+z]],0);
      this.box(this.hem,trim,x*1.19,y+.33,-2.94+z,1.6,.32,.53)
    }
  }
  face(L){
    const b=this.head,S=pal(L.skin),H=pal(L.hair),M=pal(L.helmC||'iron');
    this.form(b,S[1],[[11.37,2.6,2.6,0,.29],[12.32,4.02,3.67,0,.18],[14.83,4.14,3.65]]);
    for(const s of [-1,1]){
      this.form(b,S[2],[[12.58,.62,.7,s*2,0],[13.49,.86,.87,s*2,.05],[L.ears?14.49:13.81,.29,.45,s*(L.ears?2.92:2.12),-.1]],0);
      if(L.tusk)this.form(b,'#ffe3ad',[[11.94,.5,.43,s*.81,1.98],[12.76,.09,.12,s*.96,2.2]],0)
    }
    if(L.beard){
      const c=pal(L.beard);
      this.form(b,c[2],[[10.44,1.18,1,0,1.74],[11.82,3.68,2.45,0,1.12],[12.47,3.87,1.97,0,1.25]]);
      this.box(b,c[1],0,11.51,2.28,.66,1.32,.36)
    }
    if(!L.helm||L.helm==='bare'){
      if(L.hairStyle==='bald'){
        this.form(b,S[1],[[14.46,4.21,3.98],[15.5,3.87,3.64],[16,2.55,2.39]]);
        return
      }
      if(L.hairStyle==='cropBun')this.form(b,H[1],[[14.25,1.5,1.34,0,-2],[15.39,2.3,2.2,0,-2.29],[16.55,1.58,1.7,0,-2.07]]);
      if(L.hairStyle==='cropLong'||L.hairStyle==='cropMid'){
        const h=L.hairStyle==='cropLong'?9.84:11.21;
        this.form(b,H[2],[[h,3.26,1.35,0,-2.19],[13.75,4.47,1.89,0,-1.53]]);
        this.box(b,H[1],-.5,(13.78+h)/2,-2.78,1,13.78-h,.42)
      }
      this.form(b,H[1],[[13.8,4.74,4.36,0,-.16],[15.34,4.91,4.58,0,-.15],[16.18,3.45,3.48,-.19,-.3]]);
      this.form(b,H[2],[[11.9,3.39,1.55,0,-1.21],[14.47,4.7,2.63,0,-.95]]);
      for(const s of [-1,1]){
        this.box(b,H[2],s*1.89,13.67,1.23,.62,1.75,.75);
        this.box(b,H[0],s*1.18,15.56,.56,1.29,.68,2.53)
        this.box(b,H[2],s*1.46,14.31,-1.67,.61,2.03,.56)
      }
      this.form(b,H[1],[[13.35,.67,.47,-.95,1.91],[15.24,2.81,1.75,-.36,1.42],[16.3,1.97,2.68,.3,.37]],0);
      return
    }
    const hood=L.helm==='hood',closed=/great|closed|full/i.test(L.helm),w=L.helm==='kettle'?6.28:5.23;
    this.form(b,M[1],[[13.66,4.86,4.51],[15.06,4.83,4.56],[16.3,3.14,3.36],[16.58,1.45,1.83]]);
    this.form(b,M[2],[[11.43,4.45,2.92,0,-.73],[14.25,4.87,3.54,0,-.55]]);
    this.form(b,M[0],[[13.62,w,w*.94],[14.12,5.08,4.8]]);
    for(const s of [-1,1])this.box(b,M[2],s*1.89,12.85,1.16,.93,1.96,1.34);
    if(!hood)this.box(b,M[0],0,13.23,2.15,.41,1.82,.41);
    if(closed){
      this.box(b,'#161a27',0,13.31,2,3.57,.65,.47);
      this.form(b,M[1],[[11.22,2.98,1.43,0,1.41],[13.08,4.06,1.54,0,1.68]])
    }
  }
  limbs(L,s){
    const x=s*1.09,a=s*2.86,A=pal(L.outer),M=pal(L.armor==='plate'?L.outer:'iron');
    const thigh=this.joint(this.hip,x,6,0),shin=this.joint(thigh,x,3.4,0),foot=this.joint(shin,x,.93,0);
    this.legs.push({s,thigh,shin,foot});
    this.form(thigh,pal(L.legsC||L.legs)[1],[[2.92,1.58,1.81,x],[6.15,1.92,2.21,x]]);
    const boot=pal(L.feetC||'leather');
    this.form(shin,boot[1],[[.55,1.45,1.59,x],[3.55,1.68,1.82,x]]);
    this.form(shin,boot[0],[[2.66,1.77,1.98,x],[3.15,1.87,2.06,x]]);
    this.form(foot,boot[2],[[0,1.67,2.46,x,.32],[.58,1.76,2.51,x,.35],[1.16,1.46,1.7,x]]);
    const upper=this.joint(this.body,a,9.86,0),elbow=this.joint(upper,a,7.58,0),hand=this.joint(elbow,a,5.58,0);
    this.arms.push({s,upper,elbow,hand});
    this.form(upper,A[2],[[7.16,1.49,1.63,a],[10.01,1.84,2.24,a]]);
    this.form(upper,M[1],[[8.82,2.19,2.62,a],[10.25,2.22,2.71,a],[10.86,1.35,1.95,a-s*.2]]);
    this.form(upper,M[0],[[8.8,2.3,2.75,a],[9.19,2.27,2.77,a]]);
    this.form(elbow,A[3],[[5.7,1.38,1.59,a],[7.86,1.6,1.77,a]]);
    this.form(elbow,'#cf9139',[[6.15,1.51,1.68,a],[6.51,1.6,1.75,a]]);
    this.form(hand,pal(L.handsC||'leather')[1],[[4.88,1.21,1.43,a],[5.31,1.6,1.68,a],[6.18,1.52,1.49,a]]);
    if(s<0)this.grip=this.joint(hand,a,5.58,0)
  }
  equip(L,torch){
    const b=this.grip,x=-2.86,y=5.58,g='#dfaa4e',oak='#834526',steel='#aec6d7',edge='#edfaff',w=L.weapon;
    const bar=(c,h,l,d=.35)=>this.box(b,c,x,y+h,0,d,l,d);
    this.shield=L.offShield||L.shield;
    if(this.shield){
      const a=this.guard=this.joint(this.arms[1].hand,-x,5.58,0),C=pal(this.shield);
      this.form(a,g,[[3.26,.64,.5,2.86,1],[5.14,4.16,.62,2.86,1],[8.06,4.52,.6,2.86,1]]);
      this.form(a,C[1],[[3.76,.54,.34,2.86,1.3],[5.28,3.69,.45,2.86,1.36],[7.77,4,.45,2.86,1.36]]);
      this.box(a,g,2.86,6,1.6,.51,3.32,.21);this.box(a,g,2.86,6.51,1.6,3.97,.47,.21)
    }
    if(torch){
      const h=this.flame=this.joint(this.arms[1].hand,2.86,9.6,0);
      this.box(h,oak,2.86,7.21,0,.46,4.44,.46);
      this.form(h,'#442028',[[8.59,.67,.67,2.86],[9.64,1.19,1.19,2.86]])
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
    const n=({dagger:3.2,great:7.8,bigaxe:6.8,hammer:5.35})[w]||5.54;
    if(/axe|hammer/.test(w)){
      bar(oak,n/2-.62,n+1.85,.42);
      this.box(b,steel,x,y+n,0,.94,1.28,w==='hammer'?3.23:1.54);
      if(w!=='hammer')this.form(b,edge,[[y+n-1.34,.27,.43,x,1.52],[y+n-.1,.64,1.89,x,1.14],[y+n+.79,.34,1.72,x,1.09]],0);
      return
    }
    bar('#3e2622',0,2.53,.39);bar(g,-1.27,.54,.68);
    this.box(b,g,x,y+1,0,2.76,.4,.51);
    this.form(b,steel,[[y+1.17,1,.38,x],[y+n,.79,.29,x],[y+n+1.24,.06,.06,x]],0);
    this.form(b,edge,[[y+1.19,.29,.41,x-.36],[y+n,.21,.32,x-.29],[y+n+1.24,.05,.07,x]],0)
  }
  pose(p){
    const {phase,time,move,run,attack,style,block,hit,draw}=p;
    const wave=Math.sin(phase)*move,lift=Math.cos(phase)*move,breath=Math.sin(time*2.7),st=attack>0?Math.sin(attack*Math.PI):0;
    const thrust=style==='thrust'||this.pole,high=style==='overhead';
    const cut=st&&!thrust&&!high&&!this.bow?Math.sin(attack*2*Math.PI):0;
    const stride=.41+.13*run;
    this.hip.position.y=.93+5.07*Math.cos(wave*stride);
    this.body.position.y=.5+.08*breath-.24*block-.18*st;
    this.body.rotation.set(.05+.17*run+.17*st-.31*hit+.06*block,-.17*wave-.77*cut,.04*wave-.08*hit);
    this.strap.rotation.z=-.74;
    this.head.rotation.set(-.08-.1*run+.18*hit,-this.body.rotation.y*.76+.1*Math.sin(time*1.29)*(1-move),0);
    this.cloak.rotation.x=.065+.235*move+.025*run+.04*st+.028*breath;
    this.hem.rotation.x=.045+.08*move+.07*wave+.037*Math.cos(time*3.1);
    this.hem.rotation.z=.09*wave;
    for(const {s,thigh,shin,foot} of this.legs){
      const bend=Math.max(0,s*lift)*(.83+.36*run),swing=s*wave*stride;
      thigh.rotation.x=-swing-.54*bend;
      shin.rotation.x=bend;
      foot.rotation.x=swing-.46*bend;
      thigh.position.z=-s*st*.51
    }
    for(const {s,upper,elbow,hand} of this.arms){
      const right=s<0,guard=right?0:block;
      const reach=right&&!this.bow?st:0,aim=this.bow?Math.max(draw,attack>0?1-attack:0):0;
      upper.rotation.x=.34*s*wave*(1-aim)-reach*(high?1.86:1.06)-1.04*guard-(right?1.23:.42)*aim;
      upper.rotation.z=s*(.1+.23*reach)-aim*(right?-.48:.71)-.39*guard;
      elbow.rotation.x=-.29-.18*run-.46*guard-.27*reach-(right?.04:1.05)*aim-(!right&&(this.shield||this.flame)?.52:0);
      hand.rotation.x=-elbow.rotation.x-upper.rotation.x;
      hand.rotation.z=-upper.rotation.z
    }
    if(this.guard){
      this.guard.rotation.y=.74-.69*block;
      this.guard.position.x=-block*.4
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
