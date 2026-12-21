'use strict';
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');
  window.requestAnimationFrame=()=>0;
  s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{
    try{
      const scene=new THREE.Scene(),model=new Hero3D({scene,veiled:m=>m});
      const look={...HERO_LOOK.bare,skin:'skin',hair:'brown',cloth:SIGNATURE.hero.cape};
      const idle={time:0,phase:0,move:0,run:0,attack:0,draw:0,block:0,hit:0};
      const show=(p={},L=look,yaw=0)=>{model.place(L,40,3,16,.5,yaw,{...idle,...p});scene.updateMatrixWorld()};
      show();
      const m=model.mesh,R=model.rig,foot=R.legs[0].foot;
      const tip=b=>b.getWorldPosition(new THREE.Vector3());
      const feet=tip(foot),hand=tip(R.grip),cape=tip(R.hem);
      r.ok(m.isSkinnedMesh&&m.skeleton.bones.length>=18&&m.geometry.attributes.position.count<6000,'one jointed low-poly hero');
      r.ok(Math.abs(feet.y-3-.93*.5)<.01&&Math.abs(feet.z-16)<1,'boots start level at the map foot');
      show({phase:Math.PI/2,move:1});
      r.ok(model.mesh===m&&tip(foot).distanceTo(feet)>.8&&Math.abs(tip(foot).y-feet.y)<.01&&tip(R.hem).distanceTo(cape)>.3,'stride moves the planted foot level and lifts the cape without rebuilding');
      show({attack:.5,style:'swing'});
      r.ok(tip(R.grip).distanceTo(hand)>1&&tip(R.grip).distanceTo(tip(R.arms[0].hand))<.001,'swing carries the sword with the hand');
      show({},look,Math.PI/2);
      r.ok(m.rotation.y===0&&Math.abs(R.legs[0].thigh.rotation.x)<.001,'stopping faces the new heading with both legs under the body');
      const shield={...look,offShield:'iron',helm:'great'};
      show({},shield);const shieldAt=tip(model.rig.guard);
      show({block:1},shield);
      r.ok(model.mesh!==m&&scene.children.length===1&&tip(model.rig.guard).y>shieldAt.y,'replacing gear removes the old body and the shield lifts on guard');
      for(const weapon of ['spear','bow','xbow','axe','hammer','staff',null]){
        show({draw:.8,attack:.2},{...look,weapon});
        r.ok(model.mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),'finite joints for '+(weapon||'bare hands'))
      }
      model.begin();
      r.ok(!model.mesh.visible&&!model.march({},{...look,mount:'horse'},{},0),'absent and mounted heroes leave no duplicate body')
    }catch(e){r.exc(e)}
    r.out()
  };
  document.body.appendChild(s)
};
