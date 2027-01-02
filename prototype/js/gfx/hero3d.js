'use strict';
/* Your hero in the 3D view, on foot or in the saddle (his mount one of the men's mesh: beast3d.js): his body (rig3d.js) posed each frame, his outline behind what hides him. His shadow is every soldier's
   (shadow). */

// (the ground under a model's foot, for its shadow, as the cards' (view3d.js groundTilt); up, the ground's height at a point. None with the shadows off)
const footTilt=(up,x,z,y)=>World3D.shadows()&&WORLD3D.shade.men.on?groundTilt(up,x,z,y):null;
// (a person's own lit material: as the cards, not shaded by the people's own shadows, his own the first)
const manLit=m=>{const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('menLit(vMen)','1.')};m.customProgramCacheKey=()=>key+'-man';return m};
// (s after his last blow till he stands at ease again in a fight)
const HERO_EASE=1.5,HERO_UP={x:0,y:1,z:0};
// One rig per view. Only a change of equipment or appearance replaces its geometry.
class Hero3D{
  constructor(V,scene=V.scene,U=V.veilU,up=up3){
    const T=THREE;
    this.V=V;this.scene=scene;this.up=up;
    this.surfaceMap={value:null};this.texels={value:0};
    this.mat=this.wades(manLit(V.veiled(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),U,true,true)));
    this.hidden=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,depthFunc:T.GreaterDepth});
    // (only what hides him by more than a hair, as everyone's (unit3d.js seen): not the ground his cape lies on)
    this.hidden.onBeforeCompile=s=>{s.uniforms.light={value:U?.amb?.value||new T.Color(1,1,1)};s.fragmentShader='uniform vec3 light;varying float vUp;'+XRAY_GLSL()+'\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=xrayed(vColor,vUp,vec3('+WORLD3D.xray.tint.map(v=>v.toFixed(4)).join()+'),light);');
      s.vertexShader='varying float vUp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvUp=normal.y;gl_Position=projectionMatrix*(mvPosition+vec4(0.,0.,'+WORLD3D.xray.near.toFixed(4)+',0.));')};
    this.point=new T.Vector3();this.twistQ=new T.Quaternion();this.turnedBy=0
  }
  // (the water up him (deep, its height in the scene; -1e6 on dry land): what is under it seen through it, as everyone's: unit3d.js lit3)
  wades(m){
    const was=m.onBeforeCompile,key=m.customProgramCacheKey(),deep=this.deep={value:-1e6};
    m.onBeforeCompile=s=>{
      was(s);UnitAtlas.lightShader(s);Object.assign(s.uniforms,{deep,unitAtlas:this.surfaceMap,unitPixels:this.texels});
      s.vertexShader=UnitAtlas.project+'attribute float unitTile;uniform float unitPixels;varying vec4 vSurface;varying float vDeep;uniform float deep;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvSurface=unitSurface(position,normal,unitTile,unitPixels);\nvDeep=(modelMatrix*vec4(transformed,1.)).y-deep;');
      s.fragmentShader='uniform sampler2D unitAtlas;varying vec4 vSurface;varying float vDeep;\n'+s.fragmentShader.replace('#include <color_fragment>',UnitAtlas.paint).replace('#include <map_fragment>','if(vDeep<0.)diffuseColor.a*='+WATER.draw.under.toFixed(4)+';')
    };
    m.customProgramCacheKey=()=>key+'-hero-surfaces';return m
  }
  begin(){
    if(this.mesh)this.mesh.visible=false
  }
  /* His shadow, the long one and the round one, laid by the men's own mesh as each of theirs is (unit3d.js shadow; the owner, 2026-12-27:
     "Why player have different shadow? Is the hero unit use the same class as others?"): a figure of his look put among them where
     he stands, seen in no picture but the shadows', in the soldier's stance nearest his own (stance). off: px over the ground */
  shadow(L,torch,x,y,z,k,dir,p,S,off){
    const M=ctx?.__tape?.units;if(!M)return;const a=Hero3D.stance(p,!!S,this.eased);
    if(M.shadow(L,(torch?UNIT_TORCH:0)|(p.stow?UNIT_SHEATHED:0),x,y,z,k*WORLD3D.hero,dir,a[0],a[1],a[2],a[3],off,S)){if(p.twist)M.twist(p.twist);const v=(p.lean||0)+(S?S.pitch*.7+S.lean:0);if(v)M.lean(v);if(S?.bank)M.bank(S.bank)}
  }
  // (a moment of his (place p) as a soldier's stances: his legs' clip and how far through it, his arms': rig3d.js RIG_CLIPS)
  static stance(p,rides,eased=0){
    const O=Hero3D.as||(Hero3D.as=['idle',0,'idle',0]);let low='idle',lt=(p.time||0)/STAND.t,high=null,ht=0;
    if(p.clip){low=p.clip;lt=p.t||0}
    else{
      if(p.move>.5){low=p.run>.5?'run':'walk';lt=(p.phase||0)/(2*Math.PI)}else if(eased<.5)low='guard';
      if(p.defence)high=p.defence.clip,ht=p.defence.t;
      else if(p.blow)high='atk:'+p.blow.id,ht=p.blow.t;else if(p.hurt)high=UNIT_HURT.clips[p.hurt.kind]?.[p.hurt.how]||UNIT_HURT.dodge[p.hurt.how]||null,ht=p.hurt.t;
      else if(p.block)high='block:high';else if(p.draw)high='aim',ht=p.draw;else if(p.attack)high='loose',ht=p.attack;else if(p.sheath!=null)high='draw',ht=p.sheath;
      if(high&&p.move<=.5)low=high,lt=ht
    }
    if(high===null)high=low,ht=lt;if(rides)low='ride',lt=0;O[0]=low;O[1]=lt;O[2]=high;O[3]=ht;return O
  }
  // (stow: his weapon put away, out of a fight: sheath3d.js)
  dress(L,torch,stow=false){
    const key=rigKey(L)+torch+stow;
    if(this.key===key)return;
    const T=THREE,r=new Rig3D(L,{torch,stow,own:true}),mesh=new T.SkinnedMesh(r.geo,this.mat);
    mesh.onBeforeRender=(renderer,scene,cam)=>{
      const Q=WORLD3D.units;
      this.texels.value=Q.atlas&&cam.isOrthographicCamera&&!(Q.pace&&World3D.pace.lv>=WORLD3D.pace.steps.length)
        ?renderer.domElement.height*cam.zoom*mesh.scale.x/(cam.top-cam.bottom):0;
      if(this.texels.value*this.V.rise*24<Q.plain)this.texels.value=0;
      if(this.texels.value>UnitAtlas.minPixels&&!this.surfaceMap.value)this.surfaceMap.value=UnitAtlas.texture()
    };
    mesh.add(r.hip);mesh.bind(new T.Skeleton(r.bones));mesh.frustumCulled=false;
    mesh.receiveShadow=true;mesh.renderOrder=1.7;
    // Draw the occluded silhouette after the scenery, before the solid body writes depth.
    const mark=new T.SkinnedMesh(r.geo,this.hidden);
    mark.bind(mesh.skeleton,mesh.bindMatrix);mark.frustumCulled=false;mark.renderOrder=1.6;mesh.add(mark);
    if(this.mesh){
      this.scene.remove(this.mesh);
      this.mesh.skeleton.dispose();this.mesh.geometry.dispose()
    }
    this.rig=r;this.turnedBy=0;this.mesh=mesh;this.key=key;this.scene.add(mesh)
  }
  /* p his moment (rig3d.js pose), or a soldier's stance (clip, t: rig3d.js act), lean (rad, forward), cut (the water up him, figure px) and air (a leap's height, px).
     On a mount (S, his seat on it: beast3d.js under; S.up, how far it flies over the ground) he sits there, his legs about it */
  place(L,x,y,z,k,dir,p,torch=false,S=null){
    this.dress(L,torch,!!p.stow);
    const m=this.mesh,foot=y-(S?.up||0),air=S?0:p.air||0;if(S){x=S.x;y=S.y;z=S.z}
    m.visible=true;m.position.set(x,y,z);
    m.scale.setScalar(k*WORLD3D.hero);
    m.rotation.set((p.lean||0)+(S?S.pitch*.7+S.lean:0),Math.PI/2-dir,S?.bank||0,'YXZ');
    this.deep.value=p.cut?foot+p.cut*k/this.V.rise:-1e6;
    this.mat.emissive.setScalar(p.hit*.69);
    // (a blow from how he stood as it began, and back to how he stands; his legs his step's when he walks, his seat's when he rides)
    if(this.turnedBy){this.rig.body.quaternion.premultiply(this.twistQ.setFromAxisAngle(HERO_UP,this.turnedBy));this.turnedBy=0}
    const b=p.clip||p.defence?null:p.blow;if(b&&b.at!==this.blowAt){this.blowAt=b.at;this.from=this.rig.keep(this.from)}
    // (struck, or thrown back on his feet: his trunk and arms take it, and his feet if he stands: motion3d.js MOTION3D.hit, reel)
    if(p.clip)this.rig.act(p.clip,p.t);else{this.pace(p);this.rig.pose(p);if(!S&&!p.attack&&!p.block&&!p.draw&&this.rig.twice)this.bear(p);this.calm(p,!b&&!S);if(p.defence)Guard3D.play(this.rig,p.defence.clip,p.defence.t,!p.move);else if(b)Blow3D.act(this.rig,b.id,b.t,!p.move&&!S,this.from);else if(p.hurt)Motion3D.play(this.rig,MOTION3D[p.hurt.kind][p.hurt.how],p.hurt.t,!p.move&&!S);else if(p.sheath!=null)Sheath3D.act(this.rig,p.sheath)}if(S)this.rig.straddle();
    // (his trunk turned on his hips to his foe while his legs go their way: unit3d.js footing)
    if(p.twist){this.rig.body.quaternion.premultiply(this.twistQ.setFromAxisAngle(HERO_UP,-p.twist));this.turnedBy=p.twist}
    if(p.contact){
      const shield=p.defence.clip.startsWith('cover:');
      (shield?this.rig.hold:this.rig.grip).updateWorldMatrix(true,false);
      Guard3D.point(this.rig,shield,this.point);
      Guard3D.anchor(p.contact,this.point,p.floor)
    }
    this.shadow(L,torch,x,y,z,k,dir,p,S,S?y-foot:air);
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
  march(u,L,kit,act,cut,up=0){
    if(kit.flag||L.mount&&!mountLooks(L))return false;
    const W=World3D,n=W.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,m=marchWalks(u)?1:0;
    const torch=kit.torch>0,far=this.stride(0)*k,g=L.mount?null:act.edge,E=g?{clip:Units3D.edge(g),t:g.q,lean:0}:Units3D.steep(act.pose,(u.walk||0)/far)||(u.stance&&!m&&!cut?{clip:u.stance,t:Units3D.loop(u.stance,u.id),lean:0}:null);
    const dir=g?g.dir:u.dir??marchFacing(P),y=n.up+act.dy,R=L.mount?Beasts3D.wheeling(u,dir,k):null,X=n.footX+(R?R.x:0)+(act.dx||0),Z=n.footZ+(R?R.z:0)+(act.dz||0),S=L.mount?this.mounted(u,L,X,y,Z,k,dir,!!m,R?R.r:null,cut,0,up):null;if(L.mount&&!S)return false;
    const out=Sheath3D.back(u,L),stow=out<SHEATH3D.draw.out,sheath=out>0&&out<1?out:null;// (fresh from a fight, he puts it away)
    this.place(L,X,y,Z,k,dir,S?{stow,phase:0,attack:0,block:0,draw:0,hit:0,cut,clip:sheath==null?'seat':'draw',t:sheath??S.t,lean:R?BEAST3D.crouch*R.r:0}:{
      stow,sheath,move:m,run:0,phase:(u.walk||0)*2*Math.PI/far,time:reducedMotion()?0:Time.t,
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
    const L=u.inMelee?sidearmLook(u):unitLook(u),dk=Defence.now(u),defence=Guard3D.contact(u,dk,L),out=B.blocking||B.draw||defence?1:Sheath3D.drawn(u,L),stow=out<SHEATH3D.draw.out;if(this.rig)this.dress(L,false,stow);
    // (a shot loosed, his arm's as ever; a blow struck or wound up, its own motion: blows3d.js)
    const shoots=!!u.s.range&&!u.inMelee,age=u.atkAt==null?Infinity:B.t-u.atkAt;
    const release=shoots&&age>=0&&age<ATK_ANIM,attack=!shoots||u.atkAt==null||L.mount&&!release?0:Math.max(0,Math.min(1,age/ATK_ANIM));
    const blow=!shoots&&this.rig?Blow3D.of(u,this.rig):null;
    const block=B.blocking||pose===DEF_POSE||pose===DEF_LOW||defence?1:0;
    const draw=u.shot?Math.min(1,u.shot.t/(u.shot.aim||1)):B.draw?Math.min(1,B.draw.t/DRAW_TIME):0;
    const F=this.footing(u,L,moved,!!(attack||blow||block||draw||L.mount&&(release||u.shot||B.draw))),dodge=!L.mount&&dk==='dodge',H=dodge||defence?null:Units3D.hurt(u,F.d),hurt=H||dodge?(this.hurt||(this.hurt={})):null;
    if(u.afoot&&u.horse&&!L.mount){
      const p=Beasts3D.mounting(u,F);
      if(p){p.stow=stow;p.hit=hit?1:0;p.cut=cut;return this.stand(u,L,p)}
    }
    if(H){hurt.kind=H.kind;hurt.way=H.way;hurt.how=H.how;hurt.t=H.t}else if(dodge){hurt.kind='dodge';hurt.way=hurt.how=Units3D.sways(u);hurt.t=(B.t-u.defAt)/DEFENCE.anim}
    const run=moved&&!F.back&&u.spdNow>u.s.spd*.75?1:0;
    const led=MarchEdge.fight(u,moved),g=L.mount?null:led?.edge,busy=attack||blow||block||draw||defence||hurt;
    return this.stand(u,L,{
      led,...(g&&!busy?{clip:Units3D.edge(g),t:g.q,lean:0}:{}),
      stow,sheath:out>0&&out<1?out:null,
      move:moved?1:0,run,phase:F.men.tread(F,u,this.stride(run))*2*Math.PI,twist:g&&!busy?0:defence&&!L.mount?Guard3D.turn(u,F.l,F.t,FOOTING.twist,defence.t):F.t,face:g&&!busy?g.dir:F.l,time:reducedMotion()?0:B.t,
      // (at ease between fights: a while after his last blow)
      defence,attack,release,blow,style:u.atkLook||u.atkStyle,hit:hit?1:0,block,lowBlock:pose===DEF_LOW,draw,cut,hurt,rest:!attack&&!block&&!draw&&!hit&&(u.atkAt==null||B.t-u.atkAt>HERO_EASE)
    })
  }
  /* how he stands to where he aims (unit3d.js footing): B.aim while he strikes, guards or draws there, stands by a foe or has just
     aimed; else the way he goes. men: those of his scene, who keep it */
  footing(u,L,moved,deed=false){const M=ctx.__tape?.units||this.own||(this.own=new Units3D(this.V,this.scene,null,this.up));M.near(u);const F=M.footing(u,moved,false,!!L.mount,Number.isFinite(B.aim)?B.aim:null,deed);F.men=M;return F}
  // Knocked down, the way he goes (stagger.js), and up again.
  down(u){
    const L=unitLook(u);if(!STAGGER.on)return false;
    const dir=this.footing(u,L,false).l,F=Beasts3D.unseated(u,dir)||Units3D.floored(u);
    const p={phase:0,attack:0,block:0,draw:0,hit:0,face:dir,...F};
    return L.mount?this.stand(u,L,{...p,clip:'stun',t:B.t*.8,lean:0,rear:F.t}):this.stand(u,L,p,F.back)
  }
  // (where a man in a fight stands, back figure px off it the way he faces)
  stand(u,L,p,back=0){
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1;
    const dir=p.face,g=p.led,y=w?n.up+(g?.dy||0):World3D.F3.up(u.x,u.y);
    const X=(w?n.footX:u.x)+(g?.dx||0)+(p.dx??Math.cos(dir)*back)*k,Z=(w?n.footZ:u.y)+(g?.dz||0)+(p.dz??Math.sin(dir)*back)*k;
    const Y=y+(u.lifted&&w?0:(u.z||0)*k)+(p.lift||0)*k;
    if(p.defence){p.contact=Guard3D.pending(u);p.floor=y}
    if(!L.mount){p.air=Y-y;this.place(L,X,Y,Z,k,dir,p);return this.holds(u,p,Y)}
    if(!p.clip){
      if(p.defence){p.clip=p.defence.clip;p.t=p.defence.t}
      else if(p.block){p.clip=p.lowBlock?'block:low':'block:high';p.t=0}
      else if(p.draw||u.shot||B.draw){p.clip='aim';p.t=p.draw}
      else if(p.blow){p.clip='atk:'+p.blow.id;p.t=p.blow.t}
      else if(p.release){p.clip='loose';p.t=p.attack}
      else if(p.hurt){p.clip=p.hurt.kind+':'+p.hurt.how;p.t=p.hurt.t}
      else if(p.sheath!=null){p.clip='draw';p.t=p.sheath}
      else p.clip='seat'
    }
    MountedCombat3D.select(p,u,L,dir,!!p.move);
    const z=u.lifted?0:u.z||0,S=this.mounted(u,L,X,Y-(u.lifted?0:z*k),Z,k,dir,!!p.move,p.rear,p.cut,p.hit,z*k,p.hurt,!!p.run,p.recoil);if(!S)return false;
    if(p.clip==='seat')p.t=reducedMotion()?0:S.t;
    p.lean=(p.lean||0)-p.recoil*RIDING3D.recoil;
    this.place(L,X,Y,Z,k,dir,p,false,S);return this.holds(u,p,y)
  }
  // (a named weapon out in his hand: its glow lies on it, gfx/uniquefx.js)
  holds(u,p,foot){
    if(!p.stow&&uniqueArm(u)){const g=this.rig.grip,n=Motion3D.tip(this.rig);g.updateWorldMatrix(true,false);UniqueFx.holds(u,foot,i=>this.point.set(0,i*n,0).applyMatrix4(g.matrixWorld))}
    return true
  }
  // (his mount put under him among the men (beast3d.js), rear: how far up it rears; up: px over the ground (x, y, z), a winged one's
  //  flown there (world/flight.js), another's leapt; hurt, run: how he is struck, at a run: it takes the blow with him (beast3d.js
  //  takes); his seat on it, t how far through its stride; null: none)
  mounted(u,L,x,y,z,k,dir,moved,rear,cut,hit,up=0,hurt=null,run=false,recoil=0){
    const M=ctx.__tape?.units?.beasts;if(!M||!mountLooks(L))return null;
    const K=BEASTS3D[mountKind(L)],fly=up>.5&&K.wing,h=fly?M.men.line(up):up;
    if(K.wing&&!fly)M.flying.delete(u);
    const G=rear!=null?{clip:'rear',t:rear}:fly?M.flight(u,K,k,dir,up,M.as('fly',(B?B.t:Time.t)*K.wing.beat)):
      M.takes(hurt,run,hurt&&Stagger.reel(u))||M.gait(u,K,x,z,k,moved,dir);
    const t=G.t,S=M.under(L,null,x,y+h,z,k,dir,G.clip,t,fly?0:M.tilt(u,x,z,k,dir)+M.jolt(hurt,run)+recoil*RIDING3D.horse,cut,hit?UNIT_HIT:0,G.balance);
    if(S){S.t=t;S.up=h;if(h)M.men.data[S.j+19]=h}return S
  }
}
