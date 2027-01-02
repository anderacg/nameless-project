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
      const {position,skinIndex,unitTile}=m.geometry.attributes;
      r.ok(unitTile.count===position.count&&unitTile.array.includes(UnitAtlas.linen)&&unitTile.array.includes(0)&&skinIndex.array.every((v,i)=>!(i%4)||!v),'hero cloth and skin keep separate materials and clean bone indices');
      {
        const hand=R.arms[0].hand,grip=R.grip.userData;
        let toe=-Infinity,heel=Infinity,inside=Infinity,outside=-Infinity;
        for(let i=0;i<position.count;i++){
          const joint=skinIndex.getX(i);
          if(joint===foot.userData.i){toe=Math.max(toe,position.getZ(i));heel=Math.min(heel,position.getZ(i))}
          if(joint===hand.userData.i){inside=Math.min(inside,position.getX(i));outside=Math.max(outside,position.getX(i))}
        }
        r.ok(toe>1&&heel<0&&toe-heel<2.15*R.build.leg[2],'the shorter boot still covers the heel and reaches forward');
        r.ok(inside<grip.x&&outside>grip.x&&R.grip.parent===hand,'the grip sits inside the weapon hand')
      }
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
      r.ok(model.mesh!==m&&scene.children.length===1&&tip(model.rig.guard).y>shieldAt.y,'replacing gear removes the old body and the shield lifts on guard');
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
      // The same pose can carry several different weapons. Count only triangles attached to the grip.
      {
        const equipped=(weapon,offhand)=>lookOf('hero',0,true,0,null,null,{...emptyGear(),weapon,offhand});
        const shape=(L,detail=0)=>{
          const a=new Rig3D(L,{bare:true,own:!detail,detail}),p=[],c=[];
          for(let i=0;i<a.points.length/3;i++)if(a.joints[4*i]===a.grip.userData.i){
            p.push(...a.points.slice(i*3,i*3+3));c.push(...a.colors.slice(i*3,i*3+3))
          }
          return {form:p.join(),paint:c.join(),faces:p.length/9,stance:a.stanceKey}
        };
        const named={fangdagger:'dagger',clawblade:'sword',kingsblade:'sword',trollclub:'warhammer',wyrmspear:'spear',dragonfang:'greatsword'};
        for(const d of [0,1,2]){
          const forms=new Set(),bad=[];
          for(const [id,base] of Object.entries(named)){
            const L=equipped(id),a=shape(L,d),plain=shape(equipped(gearId(base,2)),d);
            if(a.form===plain.form||a.paint===plain.paint||a.stance!==plain.stance||!a.faces||a.faces>(d===2?70:100))bad.push(id);
            forms.add(a.form)
          }
          r.ok(!bad.length&&forms.size===6,'six distinct drops keep their grips and triangle budget at detail '+d+' '+bad.join())
        }
        const bases=Object.keys(BASES).filter(b=>BASES[b].slot==='weapon'),miss=[];
        for(const base of bases){
          const looks=MATERIALS.map((m,t)=>equipped(gearId(base,t))),a=looks.map(L=>shape(L));
          if(new Set(a.map(o=>o.form)).size!==1||new Set(a.map(o=>o.paint)).size!==7||new Set(looks.map(rigKey)).size!==7)miss.push(base)
        }
        r.ok(!miss.length,'seven colours share one shape per weapon family '+miss.join());
        const dual=equipped('clawblade','kingsblade'),swap=equipped('kingsblade','clawblade');
        show({},dual);const kept=model.mesh;show({attack:.4,style:'swing'},dual);
        r.ok(model.mesh===kept&&model.rig.off&&rigKey(dual)!==rigKey(swap),'paired weapons animate in one cached body and remember each hand');
        show({},swap);r.ok(model.mesh!==kept&&rigKey(equipped('g_sword_2'))===rigKey(equipped('gd_sword_2')),'swapping blades replaces the model, damage keeps the finish');
        const side=sidearmLook({look:equipped('g_bow_6')});
        r.ok(!side.weaponStyle&&side.weapon==='sword'&&!easeLook(dual).offStyle,'a sidearm and a resting figure leave the old finishes behind');
        const magic=equipped('g_wand_5','g_tome_4'),rig=(L,opts)=>new Rig3D(L,{bare:true,...opts});
        const caster=rig(magic,{own:true}),far=rig(magic,{detail:2}),torch=rig(magic,{torch:true});
        const pages=a=>a.joints.filter((j,i)=>!(i%4)&&j===a.hold.userData.i).length/3;
        r.ok(caster.weapon==='wand'&&caster.tome&&!caster.twice&&Motion3D.tip(caster)<5&&caster.stanceKey!==rig(equipped('g_staff_5')).stanceKey,'a short wand leaves a hand for the tome');
        r.ok(pages(caster)>pages(far)&&pages(caster)<=88&&pages(far)>0&&pages(far)<=16,'the distant tome drops its small fittings');
        const aim=(clip,t)=>{
          caster.act(clip,t);caster.hip.updateMatrixWorld(true);
          return new THREE.Vector3(0,Motion3D.tip(caster),0).applyMatrix4(caster.grip.matrixWorld)
        };
        const ready=aim('aim',1);
        r.ok(ready.distanceTo(aim('loose',0))<.001&&ready.distanceTo(aim('loose',.5))>1,'casting starts at the aimed tip and extends the wand');
        const left=rig(equipped(null,'fangdagger')),spear=rig(equipped('g_spear_2','g_tome_2'));
        r.ok(!left.weapon&&left.off&&rig(equipped('kingsblade','g_wand_3')).off==='wand','the left hand keeps its weapon even with the right hand empty');
        r.ok(spear.tome&&!spear.twice&&Motion3D.hold(spear)==='pole','a spearman carrying a book uses one hand on the shaft');
        const brand=equipped('g_sword_1','g_torch_3');
        r.ok(rig(brand).flame&&!rig(easeLook(brand)).flame&&rigKey(brand)!==rigKey(equipped('g_sword_1')),'equipped torches appear in hand and are set aside at rest');
        r.ok(torch.flame&&!torch.tome&&!easeLook(magic).tome&&!sidearmLook({look:magic}).wand,'torch, rest and sidearm poses clear displaced gear')
      }
      {
        const outfit=(cape,body)=>lookOf('hero',0,true,0,null,null,{...emptyGear(),cape,body});
        const named=['dragoncloak','griffcharm','widowcloak','motherpelt','deathshroud'];
        const fits=[...named.map(id=>outfit(id)),outfit(null,'bearcoat'),outfit('g_cloak_1')];
        const panel=(L,detail)=>{
          const a=new Rig3D(L,{bare:true,own:!detail,detail}),points=[],paint=[];
          for(let i=0;i<a.points.length;i+=3){
            const j=a.joints[i/3*4];
            if(j!==a.cloak.userData.i&&j!==a.hem.userData.i)continue;
            points.push(...a.points.slice(i,i+3));paint.push(...a.colors.slice(i,i+3))
          }
          return {shape:points.join(),paint:paint.join(),faces:points.length/9,stance:a.stanceKey}
        };
        for(const d of [0,1,2]){
          const cuts=fits.map(L=>panel(L,d));
          r.ok(new Set(cuts.map(a=>a.shape)).size===fits.length&&cuts.every(a=>a.faces>0&&a.faces<=(d===2?32:204)),'distinct cape panels within budget at detail '+d)
        }
        const tiers=MATERIALS.map((_,i)=>panel(outfit(gearId('cloak',i)),0));
        r.ok(new Set(tiers.map(a=>a.paint)).size===7&&rigKey(outfit('g_cloak_2'))===rigKey(outfit('gd_cloak_2')),'all seven cloak finishes, with damage retaining the material');
        const both=outfit('dragoncloak','bearcoat'),wolf=outfit('motherpelt');
        r.ok(both.cloth.cut==='dragoncloak'&&both.cape===ITEMS.bearcoat.col&&wolf.cloth.fur,'a cloak over the coat keeps the bear collar, the wolf pelt has its own fur');
        const rider={...wolf,mount:'horse'},foot=footLook(rider);
        r.ok(rigKey(rider)!==rigKey(foot)&&panel(rider,1).shape!==panel(foot,1).shape&&rigKey(foot)===rigKey(wolf),'dismounting restores the hanging pelt after the saddle drape');
        show({},both);const mesh=model.mesh,hem=tip(model.rig.hem);
        show({move:1,phase:Math.PI/2},both);
        r.ok(model.mesh===mesh&&tip(model.rig.hem).distanceTo(hem)>.3&&panel(both,1).stance===panel(wolf,1).stance,'cloak moves on the existing mesh and keeps the shared stance')
      }
      // his shadow is every soldier's (the owner, 2026-12-27: "Why player have different shadow?"): a figure of his look put among the
      // men, as they are, seen by the shadows alone; in the soldier's stance nearest his own; none of it with the shadows off
      {const AT=UNIT_AT,was=ctx,s0=prefGet('shadows3d'),m0=prefGet('men3d'),V={scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-40,40,48,0,-200,200),r:{capabilities:{vertexTextures:true}},cv:{height:960},rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,V.scene,null,()=>3,V.cam);
       const soldier=lookOf('hum_foot',0,false,0),mine={...look,race:soldier.race},at=(p={},far=false)=>{const c=WORLD3D.units.cards;if(far)WORLD3D.units.cards=1e9;try{M.begin(1)}finally{WORLD3D.units.cards=c}if(!far)M.put(soldier,0,10,3,16,.5,0,'idle',0,'idle',0);const n=M.n;show(p,mine);M.end();return{n:M.n-n,j:M.j,a:M.data,on:M.round?.visible}};
       try{ctx={__tape:{units:M}};prefSet('shadows3d',true);prefSet('men3d','long');
        const a=at(),j=a.j,A=a.a;r.ok(a.n===1&&A[j]===40&&A[j+2]===16&&Math.abs(A[j+3]-.5*WORLD3D.hero)<1e-6&&A[j+12]===2&&A[j+13]===0&&A[j-AT.size+12]===1&&!model.cast&&!model.twin&&!a.on,'his shadow is one of the men\'s, where he stands and as big as he is, seen by the shadows alone');
        prefSet('men3d','static');const b=at(),q=b.j-AT.size,B0=b.a;r.ok(b.n===1&&b.on&&B0[b.j+21]===B0[q+21]&&B0[b.j+22]===B0[q+22]&&B0[b.j+21]===WORLD3D.shade.men.round.man[0]&&World3D.rounds()&&!World3D.casts(),'People\'s shadows on Static: the same round under him as under a soldier ('+B0[b.j+21]+' by '+B0[b.j+22]+')');
        const up=at({air:5}),far=at({},true);prefSet('men3d','long');const farL=at({},true);r.ok(up.a[up.j+19]===5&&far.n===1&&farL.n===1,'leaping, it stays on the ground under him; however far off he keeps his shadow, round or long, as the men keep theirs (models at any distance)');
        M.begin(1);const mounted={...mine,mount:'horse'},seat=M.beasts.under(mounted,null,4,3,5,1,.4,'run',.4,0,0,0);
        const pose={...idle,clip:'saddle:right',t:.4,twist:.6};
        if(seat)model.place(mounted,4,3,5,1,.4,pose,false,seat);
        r.ok(seat&&M.n===2&&M.data.slice(M.j+16,M.j+19).every(Number.isFinite)&&Math.abs(M.data[M.j+20]-.6)<.001&&model.rig.hip.position.length()===0,'a mounted swing keeps its saddle and casts a turned shadow on the horse ground');
        {const prev=B,now=World3D.now,u={id:5,hero:true,hp:10,x:4,y:5,face:1,look:mounted,horse:{look:mounted},s:{spd:36},afoot:true,down:DISMOUNT.stun,downFor:DISMOUNT.stun};
          B={t:0,opts:{},world:{scale:6}};World3D.now={footX:4,footZ:5,up:3};
          try{
            Dismount.drop(u,0);M.begin(1);model.down(u);const high=model.mesh.position.y;
            u.down-=DISMOUNT.fall;B.t+=DISMOUNT.fall;model.down(u);
            r.ok(high>8&&model.mesh.position.y===3&&model.mesh.position.x>4&&M.data[M.j+19]===0,'the hero drops from the saddle onto the world battle ground and the shadow follows');
            u.down=0;u.remount='auto';u.mountT=DISMOUNT.mountT*.6;
            Object.assign(u.horse,{rider:u,dir:0,x:u.x,y:u.y,side:1});
            M.begin(1);model.fight(u,false,null,false,0);
            r.ok(model.mesh.position.z<5&&model.mesh.position.y>3&&Math.abs(M.data[M.j+19]-(model.mesh.position.y-3))<.001,'the hero climbs back from the flank with his shadow below him')
          }finally{B=prev;World3D.now=now}
        }
        prefSet('shadows3d',false);const off=at();r.ok(off.n===0&&!off.on&&!World3D.casts()&&!World3D.rounds(),'the shadows off: neither, whichever is chosen')
       }finally{ctx=was;prefSet('shadows3d',s0);prefSet('men3d',m0)}
       {
         const old=B;B={t:1};
         try{
           const h={hero:true,defAt:1,defH:'low',defK:'parry'},L={weapon:'sword',shield:'wood'};
           r.ok(Guard3D.contact(h,Defence.now(h),L).clip==='parry:low','automatic parries follow the incoming height');
           B.t+=.02;Defence.guarded(h,.5,DUEL.push+1);B.t+=.12;
           const defence=Guard3D.contact(h,null,L),p=Hero3D.stance({defence,move:1},false);
           r.ok(p[0]==='walk'&&p[2]==='cover:high+'&&p[3]===defence.t,'a manual shield impact keeps the walking stride');
           r.ok(Guard3D.turn(h,0,0,1,0)===0&&Guard3D.turn(h,0,0,1,.4)===.5&&Guard3D.turn(h,0,0,1,1)===0,'turn to the blow then return to guard');
           B.t+=1;r.ok(!Guard3D.contact(h,Defence.now(h),L),'the contact expires')
         }finally{B=old}
       }
       const C=(p,rides,e)=>Hero3D.stance({...idle,...p},rides,e).join(),has=c=>!!RIG_CLIPS[c.split(':')[0]];
       r.ok(C({},false,1).startsWith('idle,')&&C({},false,0).startsWith('guard,')&&C({move:1,phase:Math.PI},false)==='walk,0.5,walk,0.5'&&C({move:1,run:1,phase:Math.PI},false)==='run,0.5,run,0.5'&&C({move:1,phase:0,block:1},false)==='walk,0,block:high,0'&&C({draw:.5},false,0)==='aim,0.5,aim,0.5'&&C({clip:'seat',t:.2},true)==='ride,0,seat,0.2'&&C({clip:'cliff',t:.25},false)==='cliff,0.25,cliff,0.25'&&['idle','guard','walk','run','block:high','aim','loose','ride','cliff'].every(has),'its stance is a soldier\'s, the nearest to his own: at ease, on guard, going, guarding, drawing, riding, climbing')}
      // in water, on a climb and knocked down he is the same body: the water's line up him, his stance, and back to himself after
      model.V.rise=.8;show();const dry=model.deep.value,knee=tip(R0().legs[0].foot),stood=model.mesh;show({cut:8});
      r.ok(dry<-1e5&&Math.abs(model.deep.value-(3+8*.5/.8))<1e-6&&model.mesh===stood&&model.mat.transparent,'in water he stays a model, the line as high up him as the water: '+model.deep.value);
      show({clip:'cliff',t:.25});const reach=tip(R0().grip).y;show({clip:'fall:back',t:1});const lies=tip(R0().head).y;show();
      const again=tip(R0().legs[0].foot);
      r.ok(reach>8&&lies<6&&again.distanceTo(knee)<1e-6&&tip(R0().head).y>9,'he climbs with his hands over him ('+reach.toFixed(1)+'), lies when knocked down ('+lies.toFixed(1)+'), and stands as he did');
      model.begin();
      r.ok(!model.mesh.visible&&!model.march({},{...look,mount:'none such'},{},0),'an absent hero, or one on a mount with no body, leaves no duplicate')
    }catch(e){r.exc(e)}
    r.out()
  };
  document.body.appendChild(s)
};
