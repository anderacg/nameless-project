'use strict';
/* the blows' motions (gfx/blows3d.js, gfx/motion3d.js, the owner, 2026-12-22: "design a better animation for each weapon movesets"): every moveset's
   step has a blow of its own and every look of every hold one, a blow begins and ends as he stands, his feet stay on the ground and
   his weapon's point out of it, both hands keep a two-hander, a blow marked for him is the one drawn (and a hard attack's from its
   wind-up), a walking man keeps his legs, a second weapon in the left hand, one table of motions for every race's build, a motion
   of another kind played the same way, each unit type its weapon's moveset (one-handed behind a shield or in the saddle), a spell's
   cast and a javelin's throw, and no draw of Math.random */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const was=B,R0=Math.random;try{run(r)}catch(e){r.exc(e)}finally{B=was;Math.random=R0}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,D=BLOW3D,MD=MOTION3D,v=new T.Vector3(),g=new T.Vector3(),a=new T.Vector3(),q=new T.Quaternion();
  const base=unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who,mk=o=>new Rig3D({...base,shield:null,offShield:null,...o},{bare:true,detail:1});
  const rigs={blade:mk({weapon:'sword'}),shield:mk({weapon:'sword',offShield:'wood'}),hafted:mk({weapon:'axe'}),heavy:mk({weapon:'great'}),hammer:mk({weapon:'hammer'}),
    pole:mk({weapon:'spear',offShield:'wood'}),pole2:mk({weapon:'spear'}),none:mk({weapon:null}),dual:mk({weapon:'sword',offWeapon:'dagger'})};
  // (a rig's corners where it stands now: [x, y, z, its joint] each)
  const skin=R=>{R.hip.updateMatrixWorld(true);const P=R.points,o=[];for(let i=0;i<P.length/3;i++){const b=R.bones[R.joints[i*4]],u=b.userData;v.set(P[i*3]-u.x,P[i*3+1]-u.y,P[i*3+2]-u.z).applyMatrix4(b.matrixWorld);o.push([v.x,v.y,v.z,R.joints[i*4]])}return o};
  // (within a blow's own keys: past its way in from how he stood, before its way back)
  const held=(id,t)=>{const b=D.blows[id],K=b.k;return t>=K[0][0]&&t<=(b.back??Math.max(.7,K[K.length-1][0]))};
  const low=(P,of)=>P.reduce((m,p)=>of(p[3])?Math.min(m,p[1]):m,1e9),off=(P,Q)=>P.reduce((m,p,i)=>Math.max(m,Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1],p[2]-Q[i][2])),0);

  // ---- the table: every moveset's step, every hold's look
  const sets=Object.values(COMBOS),noSet=sets.filter(C=>!C.id||!D.sets[C.id]||D.sets[C.id].length<C.length||D.sets[C.id].some(b=>!D.blows[b])).map(C=>C.id||C[0].n);
  r.ok(sets.length===9&&sets.includes(COMBO)&&!noSet.length,'every moveset\'s every step has a blow of its own: '+(noSet.join()||sets.map(C=>C.id).join(', ')));
  r.ok(new Set(Object.values(D.sets).flat()).size===27,'27 blows for the 27 steps: no two alike');
  const looks=['swing','low','overhead','thrust','high','hard'],noLook=[],used=[...Object.values(D.holds),...Object.values(D.arms).flatMap(a=>Object.values(a))];
  for(const h in D.looks)for(const k of looks){const v=[D.looks[h][k]].flat();if(!v[0]||v.some(b=>!D.blows[b]))noLook.push(h+':'+k)}
  r.ok(Object.keys(D.holds).join()===['blade','hafted','heavy','pole','pole2','none','dual'].join()&&used.every(k=>D.looks[k])&&Object.keys(D.sets).every(k=>D.looks[k])&&Object.keys(D.arms).every(h=>D.holds[h])&&!noLook.length,'every hold has a moveset, a weapon of its own one too, and each a blow for every look a soldier strikes with: '+(noLook.join()||looks.length+' looks, '+Object.keys(D.looks).length+' movesets'));
  const badKeys=[];for(const id in D.blows){const b=D.blows[id],K=b.k;if(!(b.s>=.3&&b.s<=1.1&&K.length>=2&&K[0][0]>0&&K[0][0]<=.2&&K.every((k,i)=>(!i||k[0]>K[i-1][0])&&k[0]<.8&&Motion3D.ease[k[1]]&&Object.keys(k[2]).every(c=>c in MD.stand.all))))badKeys.push(id)}
  r.ok(!badKeys.length,'a blow\'s keys run in order, its wind-up short (the rules strike as it begins), its channels known: '+(badKeys.join()||Object.keys(D.blows).length+' blows'));
  {const strike=id=>{const K=D.blows[id].k;return K[1][0]*D.blows[id].s};const slow=Object.keys(D.blows).filter(id=>strike(id)>.27);
    r.ok(!slow.length&&D.blows.crush.s>D.blows.stab.s*2&&D.blows.whirl.s>D.blows.slash.s*1.5,'the strike lands within a quarter second of the blow; a heavy blow carries him far longer than a dagger\'s: '+(slow.join()||'crush '+D.blows.crush.s+' s, stab '+D.blows.stab.s+' s'))}

  // ---- holds
  r.ok(Object.entries({blade:'blade',shield:'blade',hafted:'hafted',heavy:'heavy',hammer:'heavy',pole:'pole',pole2:'pole2',none:'none',dual:'dual'}).every(([k,h])=>Motion3D.hold(rigs[k])===h),'a body\'s hold by what is in his hands: '+Object.keys(rigs).map(k=>k+' '+Motion3D.hold(rigs[k])).join(', '));
  r.ok(rigs.dual.off&&!rigs.blade.off&&!rigs.shield.off&&!mk({weapon:'great',offWeapon:'sword'}).shield&&rigs.dual.points.length>rigs.blade.points.length&&rigKey({...base,offWeapon:'dagger'})!==rigKey(base),'a second weapon in his left hand is on his body, and a body of its own');

  // ---- each hold's own blows, all the way through
  const own={blade:D.sets.one,shield:D.sets.one,hafted:D.sets.axe,heavy:D.sets.heavy,hammer:D.sets.hammer,pole:D.sets.phalanx,pole2:D.sets.thrust,none:[...D.sets.fists,'grapple'],dual:D.sets.dual};
  const bad=[],still=[],sunk=[],loose=[],odd=[];let n=0;
  for(const k in rigs){
    const R=rigs[k],h=Motion3D.hold(R),ids=new Set([...own[k],...Object.values(D.looks[Blow3D.set(R)]).flat(),...(R.shield?['bash']:[])]),feet=new Set(R.legs.map(l=>R.bones.indexOf(l.foot))),arms=new Set([R.grip,R.hold].map(b=>R.bones.indexOf(b)));
    for(const id of ids){
      n++;R.act('guard',0);const G0=skin(R);let most=0,lowest=1e9,point=1e9,hand=0;
      R.act('atk:'+id,0);if(off(skin(R),G0)>.01)bad.push(k+':'+id+' begins off');R.act('atk:'+id,1);if(off(skin(R),G0)>.01)bad.push(k+':'+id+' ends off');
      for(let i=1;i<40;i++){
        const t=i/40;R.act('atk:'+id,t);const P=skin(R);if(!P.every(p=>p.every(Number.isFinite))){bad.push(k+':'+id+' at '+t);break}
        most=Math.max(most,off(P,G0));const f=low(P,j=>feet.has(j));lowest=Math.min(lowest,f);point=Math.min(point,low(P,j=>arms.has(j)));
        if(f>(id==='crush'?3:.6))odd.push(k+':'+id+' off the ground '+f.toFixed(2)+' at '+t);
        if(MD.stand[h].lh&&held(id,t)&&D.blows[id].k.every(K=>K[2].lh==null)){R.grip.getWorldPosition(g);R.grip.getWorldQuaternion(q);a.set(0,1,0).applyQuaternion(q);R.hold.getWorldPosition(v).sub(g);hand=Math.max(hand,v.addScaledVector(a,-v.dot(a)).length())}
      }
      if(most<4)still.push(k+':'+id+' '+most.toFixed(1));if(lowest<-.9||point<-2)sunk.push(k+':'+id+' feet '+lowest.toFixed(2)+' point '+point.toFixed(2));if(hand>.5)loose.push(k+':'+id+' '+hand.toFixed(2))
    }
  }
  r.ok(!bad.length,'a blow begins as he stands and ends as he stands, and is sound all the way: '+(bad.join('; ')||n+' blows on '+Object.keys(rigs).length+' bodies'));
  r.ok(!still.length,'every blow moves him: '+(still.join()||'all'));
  r.ok(!odd.length&&!sunk.length,'his feet stay on the ground and out of it, his weapon\'s point out of it: '+([...odd,...sunk].join('; ')||'all'));
  r.ok(!loose.length,'both hands keep a two-hander\'s haft all through its blows: '+(loose.join()||'great sword, hammer and spear'));
  {const R=rigs.heavy,at=(id,t)=>{R.act('atk:'+id,t);R.hip.updateMatrixWorld(true);return R.hip.rotation.y};r.ok(Math.abs(at('whirl',.42))>5&&Math.abs(Math.abs(at('whirl',.6))-2*Math.PI)<.01&&at('hcleave',.3)===0,'the whirl turns him all the way round')}
  {const R=rigs.blade,reach=(id,t)=>{R.act('atk:'+id,t);return skin(R).reduce((m,p)=>Math.max(m,p[2]),-1e9)},z0=reach('riposte',0),z1=reach('riposte',.25),z2=reach('lowcut',.25);r.ok(z1>z0+2&&z1>z2,'a thrust reaches well out before him: '+[z0,z1,z2].map(v=>v.toFixed(1)).join(' to '))}
  {const R=rigs.blade,legs=()=>[R.hip,...R.legs.flatMap(l=>[l.thigh,l.shin,l.foot])].map(b=>b.quaternion.toArray().concat(b.position.toArray()).join()).join();R.act('walk',.3);const was=legs(),arm=R.arms[0].upper.quaternion.clone();
    Blow3D.act(R,'cleave',.2,false);r.ok(legs()===was&&R.arms[0].upper.quaternion.angleTo(arm)>.3,'a walking man strikes with his arms and his trunk: his legs are his step\'s')}
  {const R=rigs.blade;R.act('guard',0);const from=R.keep();R.act('walk',.3);const walk=skin(R);R.act('guard',0);Blow3D.act(R,'slash',.001,true,R.keep([]));const a0=skin(R);R.act('walk',.3);const F=R.keep([]);R.act('guard',0);Blow3D.act(R,'slash',.001,true,F);
    r.ok(off(skin(R),walk)<.3&&off(a0,walk)>1&&from.length===R.bones.length,'a blow begins from how he stood, not from his guard')}

  {const R=new Rig3D({...base,shield:null,offShield:null,weapon:'great'},{detail:1});let ok=true;for(const id of D.sets.heavy)for(let i=0;i<=8;i++){R.act('atk:'+id,i/8);ok=ok&&Number.isFinite(R.grip.quaternion.x+R.hip.position.y)}
    r.ok(ok&&!R.points&&Motion3D.tip(R)>4,'a body with its mesh made (the hero\'s) strikes as a bare one does: its weapon measured from its mesh')}

  // ---- one table for every build; a motion of another kind
  {const feet=Object.keys(ST).filter(k=>!ST[k].mounted).map(k=>unitSprite(k,0,false,0,0,false,true,'#3a6ac0')?.who).filter(L=>L&&unitLooks(L)&&!L.beast&&!L.size),races=['human','elf','dwarf','orc','goblin'],wrong=[];
    for(const race of races){const L=feet.find(l=>l.race===race);if(!L){wrong.push('no '+race);continue}
      for(const [w,ids] of [['great',D.sets.heavy],['spear',D.sets.thrust],['sword',D.sets.one]]){const R=new Rig3D({...L,shield:null,offShield:null,weapon:w},{bare:true,detail:1}),fs=new Set(R.legs.map(l=>R.bones.indexOf(l.foot))),two=MD.stand[Motion3D.hold(R)].lh;
        for(const id of ids)for(let i=1;i<20;i++){R.act('atk:'+id,i/20);const P=skin(R),f=low(P,j=>fs.has(j));let hand=0;if(two&&held(id,i/20)){R.grip.getWorldPosition(g);R.grip.getWorldQuaternion(q);a.set(0,1,0).applyQuaternion(q);R.hold.getWorldPosition(v).sub(g);hand=v.addScaledVector(a,-v.dot(a)).length()}
          if(!(f>-.9&&f<.6&&hand<.5&&P.every(p=>p.every(Number.isFinite)))){wrong.push(race+' '+w+' '+id+' feet '+f.toFixed(2)+' hand '+hand.toFixed(2));break}}}}
    r.ok(!wrong.length,'the same blows fit every race\'s build: feet planted, both hands on a haft: '+(wrong.join('; ')||races.join(', ')))}
  {const wave={s:1,k:[[.2,'out',{rx:.3,ry:.9,rz:.1,wt:.2,bz:.1}],[.5,'io',{rx:.5,ry:.85,rz:.1,wt:-.3,bz:-.1}]]},up=R=>{R.arms[0].hand.getWorldPosition(v);return v.y};let ok=true;
    for(const k of ['blade','pole','none']){const R=rigs[k];R.act('guard',0);const G=skin(R),y0=(R.hip.updateMatrixWorld(true),up(R));Motion3D.play(R,wave,.3);R.hip.updateMatrixWorld(true);const y1=up(R);R.act('guard',0);Motion3D.play(R,wave,1);ok=ok&&y1>y0+3&&off(skin(R),G)<.01}
    r.ok(ok&&Motion3D.keys(rigs.blade,wave)===Motion3D.keys(rigs.blade,wave)&&Motion3D.keys(rigs.blade,wave)!==Motion3D.keys(rigs.pole,wave),'a motion of another kind is a table of keys, played on any body as a blow is')}

  // ---- which blow, and how far through it
  B={t:10};
  {const R=rigs.blade,u={atkAt:10,atkStyle:'swing',s:{},hero:true},of=()=>{const b=Blow3D.of(u,R);return b&&{...b}};
    Blows.as(u,'one',1);const a1=of();B.t=10+D.blows.riposte.s/2;const a2=of();B.t=10+D.blows.riposte.s+.01;const a3=of();
    r.ok(a1.id==='riposte'&&a1.t===0&&Math.abs(a2.t-.5)<1e-9&&a3===null,'a moveset\'s step marked for him is the blow drawn, for as long as it lasts');
    B.t=20;u.atkAt=20;const stale=of();u.atkLook='low';const lk=of();u.atkLook=null;u.atkStyle='thrust';const st=of();
    r.ok(stale.id==='slash'&&lk.id==='lowcut'&&st.id==='riposte'&&Blow3D.of(u,rigs.pole2).id==='pike'&&Blow3D.of(u,rigs.none).id==='jab'&&Blow3D.of(u,rigs.heavy,'overhead').id==='hcleave'&&Blow3D.of(u,rigs.hammer,'overhead').id==='pound','with none marked, his look\'s in his weapon\'s moveset');
    {u.atkStyle='swing';B.t=20.3;const same=of().id;B.t=u.atkAt=20+1/D.turn;const next=of().id;B.t=u.atkAt=20;u.atkStyle='thrust';r.ok(same==='slash'&&next==='cleave','a look with two blows: one all through a blow, the other at another time ('+same+', '+next+')')}
    Blows.as(u,'grapple',null,true);const w=of();r.ok(w.id==='grapple'&&w.t===Blow3D.contact(D.blows.grapple),'a hard attack struck is drawn from its contact: it was brought down as it was wound up');
    Blows.as(u,'bash');r.ok(of().id==='bash'&&Blows.now(u).at===20&&(u.atkAt=21,Blows.now(u)===null),'a bash its own; a mark is its blow\'s alone');
    const k=Object.keys(u).sort().join();r.ok(k==='atkAt,atkLook,atkStyle,hero,s','a mark is kept off him: his state is the rules\' ('+k+')');
    const sol={atkAt:null,s:{},wind:{t:.5,H:{wind:.6}}},h0={...Blow3D.of(sol,R)};sol.wind.t=.1;const h1={...Blow3D.of(sol,R)};sol.wind=null;
    r.ok(h0.id==='cleave'&&h0.t>0&&h0.t<h1.t&&h1.t===D.blows.cleave.k[0][0]&&Blow3D.of(sol,R)===null,'a hard attack wound up: his weapon raised and held till it lands');
    sol.atkAt=20;Blows.as(sol,'hard',null,true);const hh=Blow3D.of(sol,rigs.hammer),hid=hh.id,ht=hh.t;
    r.ok(hid==='crush'&&ht===Blow3D.contact(D.blows.crush)&&Blow3D.of(sol,rigs.heavy).id==='whirl'&&Blow3D.of(sol,rigs.pole).id==='drive'&&Blow3D.of(sol,rigs.heavy,'overhead').id==='hcleave','a soldier\'s hard attack is his moveset\'s finisher, from its contact; a big one\'s his overhead blow')}

  {
    const u={atkAt:25,atkStyle:'swing',s:{}},R=rigs.blade,at=(id,t)=>{
      R.act('atk:'+id,t);R.hip.updateMatrixWorld(true);return R.grip.matrixWorld.elements.slice()
    };
    B.t=25.1;
    Clash.stopped.set(u,{at:25,kind:'block'});
    const shield=Blow3D.of(u,R).id,heavy=Blow3D.of(u,rigs.heavy).id;
    Clash.stopped.set(u,{at:25,kind:'parry'});
    const side=Blow3D.of(u,R).id,meet=at(shield,.17),back=at(shield,.42),aside=at(side,.42);
    r.ok(shield==='rebound'&&side==='deflect'&&back[14]<meet[14]-1&&Math.abs(aside[4]-back[4])>.25,'a shield repels the weapon and a parry turns its edge aside');
    r.ok(heavy==='rebound+'&&Clash3D.motion(heavy).s>Clash3D.motion(shield).s,'a heavy blow takes longer to recover');
    const cover=rigs.shield;
    cover.act('cover:high',.2);cover.hip.updateMatrixWorld(true);Guard3D.point(cover,true,v);
    const reach=14-v.z,edge=meet[13]+(reach-meet[14])*meet[5]/meet[6];
    r.ok(reach>meet[14]&&reach<meet[14]+Motion3D.tip(R)*meet[6]&&Math.abs(edge-v.y)<1,'the sword meets the face of a raised shield at guard range');
    const rider={clip:'atk:'+heavy,t:.38,twist:.4};
    MountedCombat3D.select(rider,u,{weapon:'sword'},0,false);
    r.ok(rider.clip==='atk:rebound+'&&rider.recoil>0,'a blocked mounted attack keeps its recoil instead of swinging through');
    B.t=25.5;r.ok(!Blow3D.of(u,R),'a short rebound does not restart the interrupted swing');
    B.t=u.atkAt=26;Clash.returns.set(u,{swing:26,kind:'parry'});
    r.ok(Blow3D.of(u,R).id==='answerBlade','a marked return begins from the parry');
    B.t=u.atkAt=27;r.ok(Blow3D.of(u,R).id!=='answerBlade','the following swing has its own motion');
    let sound=true;
    for(const rig of [R,rigs.heavy,rigs.pole2,rigs.shield])for(const id of ['rebound','deflect','reboundLow+','deflectLow+','answerShield','answerBlade']){
      for(const t of [0,.14,.4,.7,1]){
        rig.act('atk:'+id,t);rig.hip.updateMatrixWorld(true);
        if(!rig.bones.every(j=>j.matrixWorld.elements.every(Number.isFinite)))sound=false
      }
    }
    r.ok(sound,'contact clips keep every joint finite for swords, shields, two-handers and spears');
    const p={at:B.t,x:13,y:18};Clash.contact.set(u,p);B.t+=.06;
    B.world={scale:2,x0:100,y0:50};
    Guard3D.anchor(Guard3D.pending(u),{x:108,y:17,z:60},5);
    r.ok(p.dx===3&&p.dy===2&&p.h===24&&!Guard3D.pending(u),'the world contact projects above the ground and stays there after the guard moves');
    delete B.world
  }
  // ---- unit types: each its weapon's moveset; shots that are no bow's
  {const U=k=>new Rig3D(riderLook({type:k,team:0,s:ST[k],v:0}),{bare:true,detail:1}),want={militia:'one',hum_guard:'one',gob_stab:'axe',dw_axe:'axe',dw_hammer:'axe',dw_thane:'hammer',orc_brute:'heavy',orc_ironjaw:'axe',elf_blade:'heavy',
      hum_pike:'thrust',hum_spear:'phalanx',hum_knight:'phalanx',dw_ramlord:'axe',hum_mage:'staff',hum_miner:'tool',hum_farmer:'tool',hum_herder:'staff',ghoul:'fists'},got=k=>Blow3D.set(U(k)),miss=Object.keys(want).filter(k=>got(k)!==want[k]);
    r.ok(!miss.length,'each unit type strikes with its weapon\'s moveset, one-handed behind a shield or in the saddle: '+(miss.map(k=>k+' '+got(k)).join()||Object.keys(want).length+' types'));
    const wrong=[];let types=0;
    for(const k in ST){const L=riderLook({type:k,team:0,s:ST[k],v:0});if(!L||!L.race||L.beast)continue;types++;const R=new Rig3D(L,{bare:true,detail:1}),S=D.looks[Blow3D.set(R)];
      if(!S){wrong.push(k+' no moveset');continue}
      for(const lk of looks){R.act('atk:'+lk,.3);if(!skin(R).every(p=>p.every(Number.isFinite))){wrong.push(k+' '+lk);break}}}
    r.ok(types>100&&!wrong.length,'every unit type with a body has a moveset, and each of its looks a sound blow: '+(wrong.join()||types+' types'));
    const hand=R=>{R.hip.updateMatrixWorld(true);R.arms[0].hand.getWorldPosition(v);return [v.x,v.y,v.z]},odd=[];
    for(const [k,w] of [['hum_mage','staff'],['orc_thrower','throw']]){const R=U(k),M=MD.shots[R.weapon]||MD.shots.throw;R.act('idle',0);const y0=hand(R)[1];R.act('aim',1);const up=hand(R),A=skin(R);R.act('loose',0);const l0=off(skin(R),A);R.act('loose',.4);const out=hand(R);R.act('loose',1);R.act('idle',0);
      if(!(M===MD.shots[w]&&up[1]>y0+3&&l0<.01&&out[2]>up[2]+3&&A.every(p=>p.every(Number.isFinite))))odd.push(k+' up '+(up[1]-y0).toFixed(1)+' joins '+l0.toFixed(2)+' out '+(out[2]-up[2]).toFixed(1))}
    r.ok(!odd.length&&MD.shots.staff!==MD.shots.throw,'a spell cast and a javelin thrown: his hand raised as he aims, thrown out before him as he looses, from where his aim ended'+(odd.length?': '+odd.join('; '):''))}

  // ---- no draw of Math.random
  {let draws=0;const R0=Math.random;Math.random=()=>{draws++;return R0()};for(const k in rigs)for(const id in D.blows)for(const t of [.1,.25,.6,.9])rigs[k].act('atk:'+id,t);Blow3D.of({atkAt:1,s:{}},rigs.blade);Math.random=R0;
    r.ok(draws===0,'a blow draws nothing from Math.random: '+draws)}
}
