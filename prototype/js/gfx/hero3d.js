'use strict';
/* Your hero in the 3D view, on foot or in the saddle (his mount one of the men's mesh: beast3d.js): his body (rig3d.js) posed each frame, his shadows and his outline behind what hides him. */

// (the ground under a model's foot, for its shadow, as the cards' (view3d.js groundTilt); up, the ground's height at a point. None with the shadows off)
const footTilt=(up,x,z,y)=>World3D.shadows()&&WORLD3D.shade.men.on?groundTilt(up,x,z,y):null;
// (a person's own lit material: as the cards, not shaded by the people's own shadows, his own the first)
const manLit=m=>{const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('menLit(vMen)','1.')};m.customProgramCacheKey=()=>key+'-man';return m};
// How his shadows' shaders find a vertex of his (view3d.js castMat, menMat).
const HERO_BODY={
  pars:'uniform vec3 lean;uniform float lift;\n#include <common>\n#include <skinning_pars_vertex>\n',
  main:'float a=1.;vec3 transformed=position,tilt=lean;\n#include <skinbase_vertex>\n#include <skinning_vertex>\nvec3 at=(modelMatrix*vec4(transformed,1.)).xyz,root=modelMatrix[3].xyz-vec3(0.,lift,0.);'
};

// (s after his last blow till he stands at ease again in a fight)
const HERO_EASE=1.5,HERO_UP={x:0,y:1,z:0};
// One rig per view. Only a change of equipment or appearance replaces its geometry.
class Hero3D{
  constructor(V,scene=V.scene,U=V.veilU,up=up3){
    const T=THREE;
    this.V=V;this.scene=scene;this.up=up;this.sig=0;
    this.body={...HERO_BODY,U:{lean:{value:new T.Vector3()},lift:{value:0}}};
    this.mat=this.wades(manLit(V.veiled(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),U,true,true)));
    this.castM=V.castMat?.(null,U,U?.amb?.value,this.body);
    this.hidden=new T.MeshBasicMaterial({color:new T.Color(...WORLD3D.xray.tint),depthWrite:false,depthFunc:T.GreaterDepth});
    // (only what hides him by more than a hair, as everyone's (unit3d.js seen): not the ground his cape lies on)
    this.hidden.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position=projectionMatrix*(mvPosition+vec4(0.,0.,'+WORLD3D.xray.near.toFixed(4)+',0.));')};
    this.point=new T.Vector3();this.up1=new T.Vector3(0,1,0);this.twistQ=new T.Quaternion();this.turnedBy=0
  }
  // (the water up him (deep, its height in the scene; -1e6 on dry land): what is under it seen through it, as everyone's: unit3d.js lit3)
  wades(m){
    const was=m.onBeforeCompile,key=m.customProgramCacheKey(),deep=this.deep={value:-1e6};
    m.onBeforeCompile=s=>{
      was(s);s.uniforms.deep=deep;
      s.vertexShader='varying float vDeep;uniform float deep;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvDeep=(modelMatrix*vec4(transformed,1.)).y-deep;');
      s.fragmentShader='varying float vDeep;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vDeep<0.)diffuseColor.a*='+WATER.draw.under.toFixed(4)+';')
    };
    m.customProgramCacheKey=()=>key+'-hero';return m
  }
  begin(){
    if(this.mesh)this.mesh.visible=false;
    if(this.foot)this.foot.visible=false
  }
  // The dark under his feet (WORLD3D.shade.men.foot0): a round laid on the ground as it leans (t), darkest in its middle.
  ground(t,x,y,z,k,dir,ride,off){
    const T=THREE,K=WORLD3D.shade.men.foot0,on=World3D.shadows()&&WORLD3D.shade.men.on&&off<K.high;if(!on)return;
    if(!this.foot){
      const g=new T.CircleGeometry(1,20).rotateX(-Math.PI/2),n=g.attributes.position.count,c=new Float32Array(n*3).fill(1);c.fill(K.k,0,3);
      g.setAttribute('color',new T.BufferAttribute(c,3));
      const m=this.foot=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false,toneMapped:false}));
      m.renderOrder=1.5;m.frustumCulled=false;this.scene.add(m)
    }
    const m=this.foot,q=(ride?K.ride:K.r),s=k*WORLD3D.hero*(1-off/K.high);
    m.visible=true;m.position.set(x,y+K.up,z);m.scale.set(q[0]*s,1,q[1]*s);
    m.quaternion.setFromUnitVectors(this.up1,this.point.set(t?-t[0]:0,1,t?-t[1]:0).normalize()).multiply(this.twistQ.setFromAxisAngle(HERO_UP,-dir))
  }
  // His own shadows (view3d.js men): a twin of him in the people's map, and one laid flat for the lamps (flat).
  stands(){return !!this.mesh?.visible}
  flat(on){if(this.cast)this.cast.visible=on&&World3D.shadows()&&WORLD3D.shade.men.on}
  shade(U0,known){
    const m=this.mesh,i=known?1:0,M=this.shadeM||(this.shadeM=[]);m.updateMatrixWorld(true);
    this.twin.material=M[i]||(M[i]=View3D.menMat(known,this.V.flip,U0,this.body));
    return this.twin
  }
  dress(L,torch){
    const key=rigKey(L)+torch;
    if(this.key===key)return;
    const T=THREE,r=new Rig3D(L,{torch,own:true}),mesh=new T.SkinnedMesh(r.geo,this.mat);
    mesh.add(r.hip);mesh.bind(new T.Skeleton(r.bones));mesh.frustumCulled=false;
    mesh.receiveShadow=true;mesh.renderOrder=1.7;
    // Draw the occluded silhouette after the scenery, before the solid body writes depth.
    const mark=new T.SkinnedMesh(r.geo,this.hidden);
    mark.bind(mesh.skeleton,mesh.bindMatrix);mark.frustumCulled=false;mark.renderOrder=1.6;mesh.add(mark);
    const cast=this.cast=this.castM?new T.SkinnedMesh(r.geo,this.castM):null;
    if(cast){cast.bind(mesh.skeleton,mesh.bindMatrix);cast.frustumCulled=false;cast.renderOrder=1.5;cast.visible=false;mesh.add(cast)}
    // (the twin stands where he does: his own matrices, never its own)
    const twin=this.twin=new T.SkinnedMesh(r.geo,this.hidden);
    twin.bind(mesh.skeleton,mesh.bindMatrix);twin.frustumCulled=twin.matrixAutoUpdate=twin.matrixWorldAutoUpdate=false;
    twin.matrixWorld=mesh.matrixWorld;twin.bindMatrixInverse=mesh.bindMatrixInverse;
    if(this.mesh){
      this.scene.remove(this.mesh);
      this.mesh.skeleton.dispose();this.mesh.geometry.dispose()
    }
    this.rig=r;this.turnedBy=0;this.mesh=mesh;this.key=key;this.scene.add(mesh)
  }
  /* p his moment (rig3d.js pose), or a soldier's stance (clip, t: rig3d.js act), lean (rad, forward), cut (the water up him, figure px) and air (a leap's height, px).
     On a mount (S, his seat on it: beast3d.js under; S.up, how far it flies over the ground) he sits there, his legs about it */
  place(L,x,y,z,k,dir,p,torch=false,S=null){
    this.dress(L,torch);
    const m=this.mesh,foot=y-(S?.up||0),gx=x,gz=z,air=S?S.up||0:p.air||0;if(S){x=S.x;y=S.y;z=S.z}
    m.visible=true;m.position.set(x,y,z);
    m.scale.setScalar(k*WORLD3D.hero);
    m.rotation.set((p.lean||0)+(S?S.pitch*.7:0),Math.PI/2-dir,0,'YXZ');
    this.deep.value=p.cut?foot+p.cut*k/this.V.rise:-1e6;this.body.U.lift.value=y-foot;
    this.mat.emissive.setScalar(p.hit*.69);
    // (a blow from how he stood as it began, and back to how he stands; his legs his step's when he walks, his seat's when he rides)
    if(this.turnedBy){this.rig.body.quaternion.premultiply(this.twistQ.setFromAxisAngle(HERO_UP,this.turnedBy));this.turnedBy=0}
    const b=p.clip?null:p.blow;if(b&&b.at!==this.blowAt){this.blowAt=b.at;this.from=this.rig.keep(this.from)}
    // (struck, or thrown back on his feet: his trunk and arms take it, and his feet if he stands: motion3d.js MOTION3D.hit, reel)
    if(p.clip)this.rig.act(p.clip,p.t);else{this.pace(p);this.rig.pose(p);if(!S&&!p.attack&&!p.block&&!p.draw&&this.rig.twice)this.bear(p);this.calm(p,!b&&!S);if(b)Blow3D.act(this.rig,b.id,b.t,!p.move&&!S,this.from);else if(p.hurt)Motion3D.play(this.rig,MOTION3D[p.hurt.kind][p.hurt.how],p.hurt.t,!p.move&&!S)}if(S)this.rig.straddle();
    // (his trunk turned on his hips to his foe while his legs go their way: unit3d.js footing)
    if(p.twist){this.rig.body.quaternion.premultiply(this.twistQ.setFromAxisAngle(HERO_UP,-p.twist));this.turnedBy=p.twist}
    const t=footTilt(this.up,x,z,foot),q=(v,s)=>Math.round(v*s);
    this.body.U.lean.value.set(t?t[0]:0,t?t[1]:0,t?t[2]:0);
    if(!p.cut)this.ground(t,gx,S?foot:foot-air,gz,k,dir,!!S,air);
    // (what his shadow shows of him: the map drawn again when it changes, not at each breath)
    this.sig=q(x,4)*1.31+q(y,4)*2.17+q(z,4)*3.11+q(m.rotation.y,16)*7.7+q(p.phase*(p.move||0),4)*5.3+q(p.attack+p.block*2+p.draw*4+(p.blow&&!p.clip?p.blow.t*8:0),12)*11.9+q(p.time||0,2)*.37+q(this.eased||0,8)*9.1+(p.hurt&&!p.clip?q(p.hurt.t,12)*2.3:0)+(p.clip?q(p.t,16)*3.7+p.clip.length+q(p.lean||0,16):0)+(this.rig.hip.id||0)+q(p.twist||0,8)*4.7;
    return true
  }
  /* at ease as every soldier is (rig3d.js ease), a pole stood on the ground by him: come to it and out of it in GAIT.ease.t (p.rest:
     he may; ok: he strikes no blow and rides nothing) */
  calm(p,ok){
    const now=performance.now()/1000,d=Math.min(.1,Math.max(0,now-(this.calmT??now)))/GAIT.ease.t,to=ok&&p.rest&&!p.move&&!p.hurt?1:0;this.calmT=now;
    this.eased=reducedMotion()?to:Math.max(0,Math.min(1,(this.eased||0)+(to?d:-d)));if(!this.eased||!ok||p.hurt)return;
    this.stood=this.rig.keep(this.stood);this.rig.act('idle',Units3D.idle(0));this.rig.mix(this.stood,1-this.eased)
  }
  // (a two-handed weapon in both his hands, going and on his guard: rig3d.js carry)
  bear(p){const w=Math.sin(p.phase)*p.move;if(p.move<1)this.rig.carry('guard',p.run>.5?'run':'walk',p.move,w);else this.rig.carry('walk','run',p.run,w)}
  // (his step eased in as he sets off and out as he pulls up, and between his walk and his run: rig3d.js GAIT.ease)
  pace(p){
    const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-(this.paceT??now))),k=reducedMotion()?1:Math.min(1,dt*3/GAIT.ease.t),go=this.go||0,fast=this.fast||0;this.paceT=now;
    this.go=go+((p.move||0)-go)*k;if(Math.abs(this.go-(p.move||0))<.03)this.go=p.move||0;if(p.move)this.fast=fast+((p.run||0)-fast)*k;p.move=this.go;p.run=this.fast||0
  }
  // On the map (marchdraw.js drawMarcherAt): kit what he carries (marchgear.js), dy, pose, cut and up as everyone's (unit3d.js march).
  march(u,L,kit,dy,pose,cut,up=0){
    if(kit.flag||L.mount&&!mountLooks(L))return false;
    const W=World3D,n=W.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,m=marchWalks(u)?1:0;
    const torch=kit.torch>0,far=this.stride(0)*k,E=Units3D.steep(pose,(u.walk||0)/far)||(u.stance&&!m&&!cut?{clip:u.stance,t:Units3D.loop(u.stance,u.id),lean:0}:null);
    const dir=u.dir??marchFacing(P),y=n.up+dy,R=L.mount?Beasts3D.wheeling(u,dir,k):null,X=n.footX+(R?R.x:0),Z=n.footZ+(R?R.z:0),S=L.mount?this.mounted(u,L,X,y,Z,k,dir,!!m,R?R.r:null,cut,0,up):null;if(L.mount&&!S)return false;
    this.place(L,X,y,Z,k,dir,S?{phase:0,attack:0,block:0,draw:0,hit:0,cut,clip:'seat',t:S.t,lean:R?BEAST3D.crouch*R.r:0}:{
      move:m,run:0,phase:(u.walk||0)*2*Math.PI/far,time:reducedMotion()?0:Time.t,
      hit:0,attack:0,block:0,draw:0,cut,rest:!E,...E
    },torch,S);
    if(torch){
      this.rig.flame.getWorldPosition(this.point);
      const {x,y,z}=this.point,M=MARCH_GEAR;
      W.fires.burn(x,y,z,u.id,kit.torch,k*.55);
      W.fires.light(x,y,z,u.id,M.light,Math.min(M.glow,M.band/kit.lit))
    }
    return true
  }
  // (the ground a stride of his covers, figure px (rig3d.js strides): his feet keep to it; not dressed yet, his sprite's)
  stride(run){return(this.rig?this.rig.strides[run]:4*UNIT_STEP)*WORLD3D.hero}
  // In a fight (render.js drawUnitAt), cut the water up him.
  fight(u,moved,pose,hit,cut){
    if(moved&&Stagger.shoved(u))moved=false;
    const L=u.inMelee?sidearmLook(u):unitLook(u);
    // (a shot loosed, his arm's as ever; a blow struck or wound up, its own motion: blows3d.js)
    const shoots=!!u.s.range&&!u.inMelee,attack=!shoots||u.atkAt==null?0:Math.max(0,Math.min(1,(B.t-u.atkAt)/ATK_ANIM)),blow=!shoots&&this.rig?Blow3D.of(u,this.rig):null;
    const block=B.blocking||pose===DEF_POSE||pose===DEF_LOW?1:0;
    const draw=u.shot?Math.min(1,u.shot.t/(u.shot.aim||1)):B.draw?Math.min(1,B.draw.t/DRAW_TIME):0;
    const F=this.footing(u,L,moved,!!(attack||blow||block||draw)),dodge=!L.mount&&Defence.now(u)==='dodge',H=dodge?null:Units3D.hurt(u,F.d),hurt=H||dodge?(this.hurt||(this.hurt={})):null;
    if(H){hurt.kind=H.kind;hurt.way=H.way;hurt.how=H.how;hurt.t=H.t}else if(dodge){hurt.kind='dodge';hurt.way=hurt.how=Units3D.sways(u);hurt.t=(B.t-u.defAt)/DEFENCE.anim}
    const run=moved&&!F.back&&u.spdNow>u.s.spd*.75?1:0;
    return this.stand(u,L,{
      move:moved?1:0,run,phase:F.men.tread(F,u,this.stride(run))*2*Math.PI,twist:F.t,face:F.l,time:reducedMotion()?0:B.t,
      // (at ease between fights: a while after his last blow)
      attack,blow,style:u.atkLook||u.atkStyle,hit:hit?1:0,block,draw,cut,hurt,rest:!attack&&!block&&!draw&&!hit&&(u.atkAt==null||B.t-u.atkAt>HERO_EASE)
    })
  }
  /* how he stands to where he aims (unit3d.js footing): B.aim while he strikes, guards or draws there, stands by a foe or has just
     aimed; else the way he goes. men: those of his scene, who keep it */
  footing(u,L,moved,deed=false){const M=ctx.__tape?.units||this.own||(this.own=new Units3D(this.V,this.scene,null,this.up));M.near(u);const F=M.footing(u,moved,false,!!L.mount,Number.isFinite(B.aim)?B.aim:null,deed);F.men=M;return F}
  // Knocked down, the way he goes (stagger.js), and up again.
  down(u){
    const L=unitLook(u);if(!STAGGER.on)return false;
    const F=Units3D.floored(u),p={phase:0,attack:0,block:0,draw:0,hit:0,face:this.footing(u,L,false).l,...F};return L.mount?this.stand(u,L,{...p,clip:'stun',t:B.t*.8,lean:0,rear:F.t}):this.stand(u,L,p,F.back)
  }
  // (where a man in a fight stands, back figure px off it the way he faces)
  stand(u,L,p,back=0){
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1;
    const dir=p.face,y=w?n.up:World3D.F3.up(u.x,u.y);
    const X=(w?n.footX:u.x)+Math.cos(dir)*back*k,Y=y+(u.lifted&&w?0:(u.z||0)*k),Z=(w?n.footZ:u.y)+Math.sin(dir)*back*k;
    if(!L.mount){p.air=Y-y;return this.place(L,X,Y,Z,k,dir,p)}
    const z=u.lifted?0:u.z||0,S=this.mounted(u,L,X,Y-(u.lifted?0:z*k),Z,k,dir,!!p.move,p.rear,p.cut,p.hit,z*k,p.hurt,!!p.run);if(!S)return false;
    // (in the saddle, his arms at the reins but when he strikes, guards or draws)
    return this.place(L,X,Y,Z,k,dir,p.clip||p.attack||p.blow||p.block||p.draw||p.hurt?{...p,move:0,run:0,phase:0}:{...p,clip:'seat',t:S.t},false,S)
  }
  // (his mount put under him among the men (beast3d.js), rear: how far up it rears; up: px over the ground (x, y, z), a winged one's
  //  flown there (world/flight.js), another's leapt; hurt, run: how he is struck, at a run: it takes the blow with him (beast3d.js
  //  takes); his seat on it, t how far through its stride; null: none)
  mounted(u,L,x,y,z,k,dir,moved,rear,cut,hit,up=0,hurt=null,run=false){
    const M=ctx.__tape?.units?.beasts;if(!M||!mountLooks(L))return null;const K=BEASTS3D[mountKind(L)],fly=up>.5&&K.wing,h=fly?M.men.line(up):up,G=rear!=null?{clip:'rear',t:rear}:fly?{clip:'fly',t:performance.now()/1000*K.wing.beat}:M.takes(hurt,run,hurt&&Stagger.reel(u))||M.gait(u,K,x,z,k,moved),t=G.t,S=M.under(L,null,x,y+h,z,k,dir,G.clip,t,fly?0:M.tilt(u,x,z,k,dir)+M.jolt(hurt,run),cut,hit?UNIT_HIT:0);
    if(S){S.t=t;S.up=h;if(h)M.men.data[S.j+19]=h}return S
  }
}
