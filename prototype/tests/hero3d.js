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
      // (shown as he is once his step has eased in or out: hero3d.js pace)
      const show=(p={},L=look,yaw=0)=>{model.paceT=0;model.place(L,40,3,16,.5,yaw,{...idle,...p});scene.updateMatrixWorld()};
      show();
      const m=model.mesh,R=model.rig,foot=R.legs[0].foot;
      const R0=()=>model.rig;
      const tip=b=>b.getWorldPosition(new THREE.Vector3());
      const feet=tip(foot),hand=tip(R.grip),cape=tip(R.hem);
      r.ok(m.isSkinnedMesh&&m.skeleton.bones.length>=18&&m.geometry.attributes.position.count<6000,'one jointed low-poly hero');
      const {position,skinIndex}=m.geometry.attributes;
      let crown=0,sole=Infinity;
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)===R.head.userData.i)crown=Math.max(crown,position.getY(i));
        if(skinIndex.getX(i)===foot.userData.i)sole=Math.min(sole,position.getY(i))
      }
      const heads=crown/(crown-R.head.userData.y),hip=R.hip.userData.y;
      r.ok(crown>16&&crown<16.6&&heads>6&&heads<7&&Math.abs(hip/crown-.5)<.02,'adult proportions at the original map height');
      r.ok(R.grip.userData.y<hip&&R.grip.userData.y>R.legs[0].shin.userData.y,'resting hand reaches the upper thigh');
      r.ok(Math.abs(feet.y-3-(foot.userData.y-sole)*.5*WORLD3D.hero)<.01&&Math.abs(feet.z-16)<1,'boots start level at the map foot');
      show({phase:Math.PI/2,move:1});
      r.ok(model.mesh===m&&tip(foot).distanceTo(feet)>.8&&Math.abs(tip(foot).y-feet.y)<.01&&tip(R.hem).distanceTo(cape)>.3,'stride moves the planted foot level and lifts the cape without rebuilding');
      {const full=tip(foot).distanceTo(feet);show();model.paceT=performance.now()/1000-.03;model.place(look,40,3,16,.5,0,{...idle,phase:Math.PI/2,move:1});scene.updateMatrixWorld();const part=tip(foot).distanceTo(feet);
       r.ok(part>.05&&part<full*.9,'setting off, his first step is a shorter one: '+part.toFixed(2)+' of '+full.toFixed(2));show({phase:Math.PI/2,move:1})}
      for(const run of [0,1]){
        let level=true,air=0;const d=GAIT[run?'run':'walk'].down;
        for(let i=0;i<16;i++){
          const phase=i*Math.PI/8;show({phase,move:1,run});let up=0;
          for(const leg of R.legs){
            // (planted for its share of his stride (rig3d.js GAIT down, from where it lands), and never under the ground)
            const dz=tip(leg.foot).y-feet.y;let w=phase/(2*Math.PI)-.25+(leg.s>0?0:.5);w-=Math.floor(w);
            if(w<d-.01?Math.abs(dz)>.001:dz<-.001)level=false;if(dz>.01)up++
          }
          if(up===2)air++
        }
        if(run?!air:air)level=false;
        r.ok(level,'stance foot stays level and the other clears the ground at a '+(run?'run':'walk'))
      }
      show({attack:.5,style:'swing'});
      r.ok(tip(R.grip).distanceTo(hand)>1&&tip(R.grip).distanceTo(tip(R.arms[0].hand))<.001,'swing carries the sword with the hand');
      show({},look,Math.PI/2);
      r.ok(m.rotation.y===0&&Math.abs(R.legs[0].thigh.rotation.x)<.001,'stopping faces the new heading with both legs under the body');
      const shield={...look,offShield:'iron',helm:'great'};
      show({},shield);const shieldAt=tip(model.rig.guard);
      show({block:1},shield);
      r.ok(model.mesh!==m&&scene.children.length===2&&scene.children.includes(model.foot)&&tip(model.rig.guard).y>shieldAt.y,'replacing gear removes the old body and the shield lifts on guard');
      for(const weapon of ['spear','bow','xbow','axe','hammer','staff',null]){
        show({draw:.8,attack:.2},{...look,weapon});
        r.ok(model.mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),'finite joints for '+(weapon||'bare hands'))
      }
      // what he wears: every helm and armour its own shape, on his own bones
      const made=o=>{show({},{...look,...o});const g=model.mesh.geometry.attributes.position;let n=0;for(let i=0;i<g.array.length;i+=7)n+=g.array[i]*(i%97+1);return Math.round(n*1e3)+':'+g.count};
      const helms=['bare','hood',...Object.keys(DOLL_HELM).filter(h=>!['straw','plume','dragon','griffin','pelt_bear'].includes(h))],hs=new Set(helms.map(helm=>made({helm})));
      r.ok(hs.size===helms.length,'each helm its own shape: '+hs.size+' of '+helms.length);
      const suits=[{armor:'leather'},{armor:'mail'},{armor:'scale'},{armor:'plate'},{harness:true},{robe:true}],ss=new Set(suits.map(made));
      r.ok(ss.size===suits.length&&[...hs,...ss].every(k=>+k.split(':')[1]<6500),'leather, mail, scale, plate, a harness and a robe, each its own: '+ss.size);
      const shields=new Set(['wood','iron'].map(offShield=>made({offShield}))),arms=Object.keys(WPN).filter(k=>k!=='net'&&k!=='whip').concat('bow','longbow','xbow','staff','sling').map(weapon=>made({weapon}));
      r.ok(shields.size===2&&new Set(arms).size===arms.length,'a round shield and a heater; '+arms.length+' weapons, no two the same');
      // his shadows: in the people's own map when it is drawn (a twin where he stands), flat only for the lamps; none with the setting off
      // the dark under his feet, there whatever the light (the owner, 2026-12-25): on the ground, wider in the saddle, less as he
      // leaps, none in water or with the setting off
      {const F=WORLD3D.shade.men.foot0,at=(p,S=null)=>{model.begin();model.paceT=0;model.place(look,40,3,16,.5,0,{...idle,...p},false,S);const f=model.foot;return f.visible?[f.position.y,f.scale.x,f.scale.z]:null},a=at({}),j=at({air:F.high/2}),c=model.foot.geometry.attributes.color.array;
       const s0=prefGet('shadows3d');let off;try{prefSet('shadows3d',false);off=at({})}finally{prefSet('shadows3d',s0)}
       r.ok(a&&Math.abs(a[0]-3-F.up)<1e-6&&a[1]>F.r[0]*.3&&F.ride[0]>F.r[0]&&c[0]<.5&&c[3]===1&&j&&j[1]<a[1]&&Math.abs(j[0]-(3-F.high/2+F.up))<1e-6&&!at({air:F.high+1})&&!at({cut:4})&&!off,'the dark under his feet whatever the light: '+a[1].toFixed(1)+' by '+a[2].toFixed(1)+' px, clear at its rim; less as he leaps, none high up, in water or with the shadows off')}
      show();const U0={menA:{value:0},tall:{value:.5},known:{value:null},knownR:{value:null}},twin=model.shade(U0,false),s0=model.sig;
      r.ok(model.stands()&&twin.matrixWorld===model.mesh.matrixWorld&&twin.skeleton===model.mesh.skeleton&&twin.material.uniforms.tall===U0.tall,'his shadow is his own body in the people\'s map');
      show();const same=model.sig===s0;show({phase:1,move:1});r.ok(same&&model.sig!==s0,'that map is drawn again only when he moves');
      // in water, on a climb and knocked down he is the same body: the water's line up him, his stance, and back to himself after
      model.V.rise=.8;show();const dry=model.deep.value,knee=tip(R0().legs[0].foot),stood=model.mesh;show({cut:8});
      r.ok(dry<-1e5&&Math.abs(model.deep.value-(3+8*.5/.8))<1e-6&&model.mesh===stood&&model.mat.transparent,'in water he stays a model, the line as high up him as the water: '+model.deep.value);
      show({clip:'cliff',t:.25});const reach=tip(R0().grip).y;show({clip:'fall:back',t:1});const lies=tip(R0().head).y,s1=model.sig;show();
      const again=tip(R0().legs[0].foot);
      r.ok(reach>8&&lies<6&&Number.isFinite(s1)&&again.distanceTo(knee)<1e-6&&tip(R0().head).y>9,'he climbs with his hands over him ('+reach.toFixed(1)+'), lies when knocked down ('+lies.toFixed(1)+'), and stands as he did');
      model.begin();
      r.ok(!model.mesh.visible&&!model.march({},{...look,mount:'none such'},{},0),'an absent hero, or one on a mount with no body, leaves no duplicate')
    }catch(e){r.exc(e)}
    r.out()
  };
  document.body.appendChild(s)
};
