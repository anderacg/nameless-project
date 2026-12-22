'use strict';
/* Your hero on foot in the 3D view: his body (rig3d.js) posed each frame, his shadows and his outline behind what hides him. */

// (the ground under a model's foot, for its shadow, as the cards' (view3d.js groundTilt); up, the ground's height at a point. None with the shadows off)
const footTilt=(up,x,z,y)=>World3D.shadows()&&WORLD3D.shade.men.on?groundTilt(up,x,z,y):null;
// (a person's own lit material: as the cards, not shaded by the people's own shadows, his own the first)
const manLit=m=>{const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('menLit(vMen)','1.')};m.customProgramCacheKey=()=>key+'-man';return m};
// How his shadows' shaders find a vertex of his (view3d.js castMat, menMat).
const HERO_BODY={
  pars:'uniform vec3 lean;\n#include <common>\n#include <skinning_pars_vertex>\n',
  main:'float a=1.;vec3 transformed=position,tilt=lean;\n#include <skinbase_vertex>\n#include <skinning_vertex>\nvec3 at=(modelMatrix*vec4(transformed,1.)).xyz,root=modelMatrix[3].xyz;'
};

// One rig per view. Only a change of equipment or appearance replaces its geometry.
class Hero3D{
  constructor(V,scene=V.scene,U=V.veilU,up=up3){
    const T=THREE;
    this.V=V;this.scene=scene;this.up=up;this.sig=0;
    this.body={...HERO_BODY,U:{lean:{value:new T.Vector3()}}};
    this.mat=this.wades(manLit(V.veiled(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),U,true,true)));
    this.castM=V.castMat?.(null,U,U?.amb?.value,this.body);
    this.hidden=new T.MeshBasicMaterial({color:new T.Color(...WORLD3D.xray.tint),depthWrite:false,depthFunc:T.GreaterDepth});
    // (only what hides him by more than a hair, as everyone's (unit3d.js seen): not the ground his cape lies on)
    this.hidden.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position=projectionMatrix*(mvPosition+vec4(0.,0.,'+WORLD3D.xray.near.toFixed(4)+',0.));')};
    this.point=new T.Vector3()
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
    if(this.mesh)this.mesh.visible=false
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
    this.rig=r;this.mesh=mesh;this.key=key;this.scene.add(mesh)
  }
  /* p his moment (rig3d.js pose), or a soldier's stance (clip, t: rig3d.js act), lean (rad, forward) and cut (the water up him, figure px) */
  place(L,x,y,z,k,dir,p,torch=false){
    this.dress(L,torch);
    const m=this.mesh;
    m.visible=true;m.position.set(x,y,z);
    m.scale.setScalar(k);
    m.rotation.set(p.lean||0,Math.PI/2-dir,0,'YXZ');
    this.deep.value=p.cut?y+p.cut*k/this.V.rise:-1e6;
    this.mat.emissive.setScalar(p.hit*.69);
    if(p.clip)this.rig.act(p.clip,p.t);else this.rig.pose(p);
    const t=footTilt(this.up,x,z,y),q=(v,s)=>Math.round(v*s);
    this.body.U.lean.value.set(t?t[0]:0,t?t[1]:0,t?t[2]:0);
    // (what his shadow shows of him: the map drawn again when it changes, not at each breath)
    this.sig=q(x,4)*1.31+q(y,4)*2.17+q(z,4)*3.11+q(m.rotation.y,16)*7.7+q(p.phase*(p.move||0),4)*5.3+q(p.attack+p.block*2+p.draw*4,12)*11.9+q(p.time||0,2)*.37+(p.clip?q(p.t,16)*3.7+p.clip.length+q(p.lean||0,16):0)+(this.rig.hip.id||0);
    return true
  }
  // On the map (marchdraw.js drawMarcherAt): kit what he carries (marchgear.js), dy, pose and cut as everyone's (unit3d.js march).
  march(u,L,kit,dy,pose,cut){
    if(L.mount||kit.flag)return false;
    const W=World3D,n=W.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,m=marchWalks(u)?1:0;
    const torch=kit.torch>0,E=Units3D.steep(pose,(u.walk||0)/(4*WALK.foot*WALK.step));
    this.place(L,n.footX,n.up+dy,n.footZ,k,u.dir??marchFacing(P),{
      move:m,run:0,phase:(u.walk||0)*Math.PI/(2*WALK.foot*WALK.step),time:reducedMotion()?0:Time.t,
      hit:0,attack:0,block:0,draw:0,cut,...E
    },torch);
    if(torch){
      this.rig.flame.getWorldPosition(this.point);
      const {x,y,z}=this.point,M=MARCH_GEAR;
      W.fires.burn(x,y,z,u.id,kit.torch,k*.55);
      W.fires.light(x,y,z,u.id,M.light,Math.min(M.glow,M.band/kit.lit))
    }
    return true
  }
  // In a fight (render.js drawUnitAt), cut the water up him.
  fight(u,moved,pose,hit,cut){
    const L=u.inMelee?sidearmLook(u):unitLook(u);
    if(L.mount||u.s.mounted)return false;
    const attack=u.atkAt==null?0:Math.max(0,Math.min(1,(B.t-u.atkAt)/ATK_ANIM));
    const block=B.blocking||pose===DEF_POSE||pose===DEF_LOW?1:0;
    const draw=u.shot?Math.min(1,u.shot.t/(u.shot.aim||1)):B.draw?Math.min(1,B.draw.t/DRAW_TIME):0;
    return this.stand(u,L,{
      move:moved?1:0,run:moved&&u.spdNow>u.s.spd*.75?1:0,phase:(u.walkPhase||0)*Math.PI/2,time:reducedMotion()?0:B.t,
      attack,style:u.atkLook||u.atkStyle,hit:hit?1:0,block,draw,cut
    })
  }
  // Knocked down, the way he goes (stagger.js), and up again.
  down(u){
    const L=unitLook(u);if(L.mount||u.s.mounted||!STAGGER.on)return false;
    const F=Units3D.floored(u);return this.stand(u,L,{phase:0,attack:0,block:0,draw:0,hit:0,...F},F.back)
  }
  // (where a man in a fight stands, back figure px off it the way he faces)
  stand(u,L,p,back=0){
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1;
    const dir=Number.isFinite(B.aim)?B.aim:u.face<0?Math.PI:0;
    const y=w?n.up:World3D.F3.up(u.x,u.y);
    return this.place(L,(w?n.footX:u.x)+Math.cos(dir)*back*k,y+(u.lifted&&w?0:(u.z||0)*k),(w?n.footZ:u.y)+Math.sin(dir)*back*k,k,dir,p)
  }
}
