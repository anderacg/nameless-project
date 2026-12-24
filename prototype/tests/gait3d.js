'use strict';
/* a body's step and what it does between its stances (gfx/rig3d.js GAIT, stride; gfx/motion3d.js MOTION3D.hit, reel; gfx/unit3d.js
   pace, hurt; the owner, 2026-12-22: "design movement animations to be more fluid? Like running animations. And add animation such as
   being hit or knockback (without turning entire body) and other small between frame animation"): a planted foot stays where it is
   put while he goes over it, a runner is off the ground between his feet and a walker never, an arm goes against its own leg, a step
   comes round to where it began, every build's the same table; setting off and pulling up a share of a step; standing, his weight
   shifts and comes round; struck, his trunk takes it the way the blow went and his feet stay, and he is back as he stood; a fight's
   man wears it, turned no further; a step is heard as a foot lands; and no draw of Math.random */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const was=B,R0=Math.random;try{run(r)}catch(e){r.exc(e)}finally{B=was;Math.random=R0}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,tau=2*Math.PI,v=new T.Vector3();
  const base=unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who,mk=o=>new Rig3D({...base,shield:null,offShield:null,...o},{bare:true,detail:1});
  const R=mk({weapon:null}),[RL,LL]=R.legs,ankle=RL.foot.userData.y,leg=R.hip.userData.y-ankle;
  const at=b=>{R.hip.updateMatrixWorld(true);b.getWorldPosition(v);return [v.x,v.y,v.z]};

  // ---- a step: each foot planted and carried back under him, then lifted and swung forward
  const N=64,walk=[],run=[];
  for(const [run_,out] of [[0,walk],[1,run]])for(let i=0;i<N;i++){R.stride(i/N*tau,1,run_);out.push({l:at(LL.foot),r:at(RL.foot),hip:R.hip.position.y,yaw:R.hip.rotation.y})}
  const down=p=>Math.abs(p[1]-ankle)<.002*leg,both=(S,f)=>S.filter(q=>f(down(q.l),down(q.r))).length/N;
  r.ok(both(walk,(a,b)=>!a&&!b)===0&&both(walk,(a,b)=>a&&b)>.1,'a walker always has a foot on the ground, and both for a moment: '+(both(walk,(a,b)=>a&&b)*100).toFixed(0)+'% of his stride');
  r.ok(both(run,(a,b)=>!a&&!b)>.15&&both(run,(a,b)=>a&&b)===0,'a runner is off the ground between his feet: '+(both(run,(a,b)=>!a&&!b)*100).toFixed(0)+'% of his stride');
  // (planted, a foot goes back by as much each picture as he goes forward: it does not slide)
  {const slide=(S,len)=>{let worst=0;const per=len*leg/N*2;for(let i=0;i<N;i++){const a=S[i],b=S[(i+1)%N];if(down(a.l)&&down(b.l))worst=Math.max(worst,Math.abs((a.l[2]-b.l[2])-per/(2*GAIT[S===walk?'walk':'run'].down)))}return worst/leg};
   r.ok(slide(walk,GAIT.walk.len)<.004&&slide(run,GAIT.run.len)<.004,'a planted foot is carried back evenly, at one pace: off by '+(slide(walk,GAIT.walk.len)*100).toFixed(2)+'% and '+(slide(run,GAIT.run.len)*100).toFixed(2)+'% of a leg')}
  {const span=S=>Math.max(...S.map(q=>q.l[2]))-Math.min(...S.map(q=>q.l[2])),top=S=>Math.max(...S.map(q=>q.l[1]))-ankle,bob=S=>Math.max(...S.map(q=>q.hip))-Math.min(...S.map(q=>q.hip));
   r.ok(span(run)>span(walk)*1.1&&top(run)>top(walk)*2.5&&bob(run)>bob(walk)*1.3,'a run is not a quick walk: a longer stride ('+(span(walk)/leg).toFixed(2)+' → '+(span(run)/leg).toFixed(2)+' of a leg), a higher foot ('+(top(walk)/leg).toFixed(2)+' → '+(top(run)/leg).toFixed(2)+'), more rise and fall ('+(bob(walk)/leg).toFixed(3)+' → '+(bob(run)/leg).toFixed(3)+')')}
  {const jump=S=>{let w=0;for(let i=0;i<N;i++){const a=S[i],b=S[(i+1)%N];w=Math.max(w,Math.hypot(a.l[1]-b.l[1],a.l[2]-b.l[2]),Math.abs(a.hip-b.hip)*4)}return w/leg};
   r.ok(jump(walk)<.12&&jump(run)<.2,'a step comes round to where it began, with no jump in it: '+jump(walk).toFixed(3)+', '+jump(run).toFixed(3)+' of a leg a picture at most')}
  // (his feet land where a step is heard: his left a quarter of the way round, his right half a stride on)
  {const low=(ph,l)=>{R.stride(ph,1,0);return at(l.foot)[1]-ankle};
   r.ok(low(tau*.25-.5,LL)>.02*leg&&low(tau*.25+.05,LL)<.01*leg&&low(tau*.75-.5,RL)>.02*leg&&low(tau*.75+.05,RL)<.01*leg,'his left foot lands a quarter of the way round his step and his right half a stride on');
   const st=2*WALK.foot*WALK.step,ph=w=>w*Math.PI/(2*WALK.foot*WALK.step);
   r.ok(Soundscape.foot(.5*st-.1,st)===0&&Soundscape.foot(.5*st+.1,st)===1&&Soundscape.foot(1.5*st+.1,st)===2&&Math.abs(ph(.5*st)-tau*.25)<1e-9&&Math.abs(ph(1.5*st)-tau*.75)<1e-9,'and that is where a step is heard on the map (soundscape.js foot): at '+.5*st+' px walked and each '+st+' after');
   r.ok(Soundscape.foot(.9,2)===0&&Soundscape.foot(1.1,2)===1&&Soundscape.foot(3.1,2)===2,'and in a fight, by his step\'s own count')}
  // ---- his arms against his legs
  {const swing=(k,ph)=>{k.act('walk',ph);return [k.arms[0].upper.rotation.x,k.arms[1].upper.rotation.x]},hands=(k,ph)=>{k.act('walk',ph);k.hip.updateMatrixWorld(true);return k.arms.map(a=>a.hand.getWorldPosition(new T.Vector3()).z)};
   const a=hands(R,.25),b=hands(R,.75);R.act('walk',.25);const lf=at(LL.foot)[2],rf=at(RL.foot)[2];
   r.ok(lf>rf&&a[0]>a[1]&&b[1]>b[0],'empty hands swing against their own legs: his left foot before him, his right hand is ('+a.map(x=>x.toFixed(1)).join(' / ')+')');
   const K=mk({weapon:'sword'});const c=hands(K,.25),d=hands(K,.75),e=hands(R,.25),f=hands(R,.75);
   r.ok(Math.abs(c[0]-d[0])<Math.abs(e[0]-f[0])&&Math.abs(c[1]-d[1])>.5,'a sword hand swings less than an empty one, his free hand as ever');
   R.act('run',.25);const el=-R.arms[0].elbow.rotation.x;R.act('walk',.25);r.ok(el>-R.arms[0].elbow.rotation.x+.5,'a runner\'s elbows are bent')}
  // ---- every build, every hold
  {const bad=[];for(const race of ['human','elf','dwarf','orc','goblin'])for(const w of [null,'sword','spear','great','bow'])for(const sh of [null,base.shield||'round']){const k=new Rig3D({...base,race,weapon:w,shield:w==='great'||w==='bow'?null:sh,offShield:null},{bare:true,detail:1});
     for(const c of ['walk','run','walk:1','run:1','idle','guard','stun'])for(let i=0;i<8;i++){k.act(c,i/8);k.hip.updateMatrixWorld(true);const y=Math.min(...k.legs.map(l=>l.foot.getWorldPosition(v).y-l.foot.userData.y));if(!Number.isFinite(k.hip.position.y+k.body.rotation.x+k.arms[0].upper.rotation.x+k.legs[0].thigh.quaternion.x)||y<-.05*leg)bad.push(race+' '+w+' '+c)}}
   r.ok(!bad.length,'one table for every build and hold, no foot under the ground: '+(bad.slice(0,4).join()||'5 builds'))}

  // ---- between his stances: setting off and pulling up, and standing
  {const span=c=>{let a=1e9,b=-1e9;for(let i=0;i<16;i++){R.act(c,i/16);const z=at(LL.foot)[2];a=Math.min(a,z);b=Math.max(b,z)}return b-a};
   const n=GAIT.ease.n,S=Array.from({length:n-1},(_,i)=>span('walk:'+(i+1))),full=span('walk');
   r.ok(S.every((x,i)=>x>.05*leg&&x<full*.95&&(!i||x>S[i-1]))&&span('run:1')<span('run')*.95,'setting off and pulling up are shares of a step: '+S.map(x=>(x/full).toFixed(2)).join()+' of it');
   const U=new Units3D({scene:new T.Scene(),r:null},new T.Scene(),null,()=>0,null),u={id:1},seq=[];let now=10;
   const step=(moved,run)=>{U.clock=now;now+=1/60;return U.pace(u,moved,run)};
   r.ok(step(false,false)===null,'a man who stands is in no step');
   for(let i=0;i<20;i++)seq.push(step(true,false));const up=seq.indexOf('walk');
   r.ok(seq[0]==='walk:1'&&up>0&&up<=Math.ceil(GAIT.ease.t*60)+1&&seq.slice(up).every(c=>c==='walk'),'he sets off through a shorter step, in '+(up/60).toFixed(2)+' s');
   const dn=[];for(let i=0;i<20;i++)dn.push(step(false,false));const end=dn.indexOf(null),part=dn.filter(c=>/^walk:\d$/.test(c)).length;
   r.ok(part>=2&&dn.slice(0,end).every(c=>c==='walk'||/^walk:\d$/.test(c))&&/^walk:\d$/.test(dn[end-1])&&end<=Math.ceil(GAIT.ease.t*60)+1&&dn.slice(end).every(c=>c===null),'and pulls up through it, in '+(end/60).toFixed(2)+' s: his legs are not snapped straight ('+part+' pictures of a shorter step)');
   for(let i=0;i<20;i++)step(true,true);const rn=[step(true,true)];for(let i=0;i<20;i++)rn.push(step(false,true));
   r.ok(rn[0]==='run'&&rn.some(c=>/^run:\d$/.test(c))&&!rn.some(c=>/^walk/.test(c))&&rn[20]===null,'a runner pulls up from his run');
   r.ok(RIG_CLIPS.idle[0]>=8&&RIG_CLIPS.guard[0]>=6&&RIG_CLIPS.idle[1]&&RIG_CLIPS.hit[0]>=6&&!RIG_CLIPS.hit[1]&&RIG_CLIPS.reel[0]>=6,'standing, on guard, struck and thrown back are each several pictures');
   const hips=[],heads=[];for(let i=0;i<=12;i++){R.act('idle',i/12);hips.push(R.hip.position.x);heads.push(R.head.rotation.y)}
   r.ok(Math.max(...hips)-Math.min(...hips)>.1&&Math.abs(hips[0]-hips[12])<1e-6&&Math.abs(heads[0]-heads[12])<1e-6&&Math.max(...heads)-Math.min(...heads)>.1,'standing, his weight shifts and he looks about, and it comes round')}

  // ---- struck, and thrown back on his feet
  {const K=mk({weapon:'sword'}),pose=(c,t)=>{K.act(c,t);K.hip.updateMatrixWorld(true);return{l:K.legs[1].foot.getWorldPosition(new T.Vector3()),rf:K.legs[0].foot.getWorldPosition(new T.Vector3()),head:K.head.getWorldPosition(new T.Vector3()),hip:K.hip.position.clone(),yaw:K.hip.rotation.y,bx:K.body.rotation.x,bz:K.body.rotation.z}};
   const g=pose('guard',0),ways=['front','back','left','right'],bad=[];
   for(const kind of ['hit','reel'])for(const w of ways){const D=MOTION3D[kind][w];if(!D||!D.k.length){bad.push(kind+':'+w);continue}
     const a=pose(kind+':'+w,0),z=pose(kind+':'+w,1),m=pose(kind+':'+w,D.k[0][0]);
     if(a.head.distanceTo(g.head)>.05||z.head.distanceTo(g.head)>.05||z.l.distanceTo(g.l)>.05)bad.push(kind+':'+w+' ends');
     if(Math.abs(m.yaw)>1e-6)bad.push(kind+':'+w+' turns');
     const dz=m.head.z-g.head.z,dx=m.head.x-g.head.x,want=w==='front'?dz<-.8:w==='back'?dz>.8:w==='left'?dx>.8:dx<-.8;if(!want)bad.push(kind+':'+w+' way '+dx.toFixed(1)+','+dz.toFixed(1));
     if(m.l.y<K.legs[1].foot.userData.y-.05||m.rf.y<K.legs[0].foot.userData.y-.05)bad.push(kind+':'+w+' feet')}
   r.ok(!bad.length,'struck or thrown back, he begins and ends on his guard, his head goes the way the blow went, he is not turned and his feet stay on the ground: '+(bad.join()||'4 ways each'));
   // (the owner, 2026-12-24: "shaking or dodging or something rather than turn a whole body")
   {const off=[],tr=(c,t)=>{K.act(c,t);return K.body.rotation.y},all=[['hit',['hunch',...ways]],['reel',ways],['dodge',['back','left','right']]],g0=(K.act('guard',0),K.body.rotation.y);
    for(const [kind,L] of all)for(const w of L)for(let i=0;i<=20;i++)if(Math.abs(tr(kind+':'+w,i/20)-g0)>.02||Math.abs(K.hip.rotation.y)>1e-6){off.push(kind+':'+w);break}
    r.ok(!off.length,'struck, thrown back or dodging, his trunk is as square to his foe as on his guard: '+(off.join()||'12 motions'));
    const turns=w=>{let n=0,last=0,d=0;for(let i=0;i<=40;i++){K.act('hit:'+w,i/40);const v=w==='front'||w==='back'?K.body.rotation.x:K.body.rotation.z;if(i){const e=v-last;if(Math.abs(e)>1e-4){if(d&&Math.sign(e)!==d)n++;d=Math.sign(e)}}last=v}return n};
    const sh=['hunch',...ways].map(turns);r.ok(sh.every(n=>n>=3),'a blow shakes him: his trunk goes to and fro '+sh.join(', ')+' times');
    const D=pose('dodge:back',.45),l=pose('dodge:left',.45),q=pose('dodge:right',.45);r.ok(D.head.z<g.head.z-1.5&&l.head.x>g.head.x+1.5&&q.head.x<g.head.x-1.5&&l.head.y<g.head.y,'a dodge sways him back, to his left or to his right, clear of it')}
   const h=pose('hit:front',MOTION3D.hit.front.k[0][0]),rl=pose('reel:front',MOTION3D.reel.front.k[1][0]);
   r.ok(g.head.z-rl.head.z>g.head.z-h.head.z&&MOTION3D.reel.front.s>MOTION3D.hit.front.s,'thrown back is more than struck, and longer');
   // (which way: the blow's own against the way he faces)
   B={t:10};const u={hitAt:10-.05,face:1},way=(a,dir)=>{HIT_WAY.set(u,a);return Units3D.hurt(u,dir,null)?.way};
   r.ok(way(Math.PI,0)==='front'&&way(0,0)==='back'&&way(Math.PI/2,0)==='right'&&way(-Math.PI/2,0)==='left'&&way(0,Math.PI)==='front'&&way(null,0)==='front','a blow against the way he faces throws him back, one from behind forward, one across him to its side');
   const H=Units3D.hurt(u,0,null);r.ok(H.kind==='hit'&&H.clip===UNIT_HURT.clips.hit[H.how]&&Math.abs(H.t-.05/UNIT_HURT.hit)<1e-9,'it is his stance for as long as it lasts ('+UNIT_HURT.hit+' s)');
   u.hitAt=10-UNIT_HURT.hit-.01;r.ok(Units3D.hurt(u,0,null)===null,'and then he stands as he did');
   u.stagAt=10-.1;HIT_WAY.set(u,Math.PI);const G=Units3D.hurt(u,0,null);r.ok(G.kind==='reel'&&G.way==='front'&&G.clip==='reel:front','a blow that staggers him rocks him back on his feet');
   r.ok(Units3D.hurt(u,0,{e:.5,lean:.2,dx:2}).kind==='reel'&&Units3D.hurt(u,0,{e:.5,lean:.2,dx:2}).t===.5,'so does a throw, by how far through it he is');
   B=null}
  // (a blow marks the way it went, and nothing more of the fight: attacks.js hit)
  {const src=String(Fighter.prototype.wound);r.ok(/HIT_WAY\.set\(t,/.test(src)&&src.match(/HIT_WAY/g).length===1&&!/hitA\b/.test(src),'a blow\'s way is kept beside him (HIT_WAY), not on him, and the fight never reads it: it is for the drawing alone')}

  // ---- his feet keep to the ground he covers (strides), whatever his build (the owner, 2026-12-23: "moonwalking")
  {const bad=[];for(const race of ['human','elf','dwarf','orc','goblin']){const K=mk({race,weapon:null}),[w,q]=K.strides,F=K.legs[1].foot;
     for(const [far,run_] of [[w,0],[q,1]]){const z=i=>{K.stride(i/64*tau,1,run_);K.hip.updateMatrixWorld(true);F.getWorldPosition(v);return [v.y-F.userData.y,v.z]};let worst=0;
       for(let i=0;i<64;i++){const a=z(i),b=z(i+1);if(Math.abs(a[0])<.01&&Math.abs(b[0])<.01)worst=Math.max(worst,Math.abs(a[1]-b[1]-far/64))}if(worst>.12)bad.push(race+(run_?' run ':' walk ')+worst.toFixed(2))}}
   r.ok(!bad.length,'gone a stride on, a planted foot has stayed where it was put: '+(bad.join()||'5 builds, walking and running'))}

  // ---- at ease: his feet stay, and a pole stands on the ground by him ("when idle or non combat the pole should touch the groud")
  {const bad=[],off=[];for(const race of ['human','elf','dwarf','orc','goblin'])for(const w of ['spear','pike','javelin','staff',null]){const K=mk({race,weapon:w}),L=w&&RIG3D.long[w],feet=[],butt=[];
     for(let i=0;i<16;i++){K.act('idle',i/16);K.hip.updateMatrixWorld(true);for(const l of K.legs){l.foot.getWorldPosition(v);feet.push([l.s,v.x,v.y-l.foot.userData.y,v.z])}
       if(L){v.set(0,-L[1]*(K.build.gear||1),0);K.grip.localToWorld(v);butt.push([v.x,v.y,v.z])}}
     for(const s of [-1,1]){const F=feet.filter(f=>f[0]===s);if(F.some(f=>Math.abs(f[2])>.02||Math.hypot(f[1]-F[0][1],f[3]-F[0][3])>.02))bad.push(race+' '+w)}
     if(butt.some(b=>Math.abs(b[1])>.02||Math.hypot(b[0]-butt[0][0],b[2]-butt[0][2])>.35))off.push(race+' '+w)}
   r.ok(!bad.length,'at ease his feet stay where they stand while his weight goes over: '+(bad.join()||'5 builds'));r.ok(!off.length,'a pole at rest stands on the ground, in one place: '+(off.join()||'spear, pike, javelin and staff'));
   const K=mk({weapon:'spear'});K.act('guard',0);r.ok(K.grip.position.length()===0,'on his guard he holds it where he fights with it');
   const [up,un]=RIG3D.long.spear;r.ok(up+un>1.25*(K.head.userData.y+2.5)&&RIG3D.long.pike[0]+RIG3D.long.pike[1]>up+un,'a spear is longer than a man, a pike longer still')}

  // ---- a two-handed weapon in both his hands however he goes ("Two handed should have different movement like using both arm")
  {const bad=[],low=[],one=mk({weapon:'great',shield:'round'}),q=new T.Quaternion(),g=new T.Vector3(),u=new T.Vector3();
   for(const race of ['human','elf','dwarf','orc','goblin'])for(const w of ['great','bigaxe','hammer','spear','pike']){const K=mk({race,weapon:w}),pole=!!RIG3D.long[w];
     for(const c of ['idle','walk','run','march','guard','block:high'])for(let i=0;i<8;i++){K.act(c,i/8);K.hip.updateMatrixWorld(true);if(pole&&c==='idle')continue;
       K.grip.getWorldPosition(g);K.grip.getWorldQuaternion(q);u.set(0,1,0).applyQuaternion(q);K.arms[1].hand.getWorldPosition(v).sub(g);const off=v.addScaledVector(u,-v.dot(u)).length();if(off>.6)bad.push(race+' '+w+' '+c+' '+off.toFixed(2));
       if(!pole&&c==='idle'){const y=g.y+u.y*Motion3D.tip(K);if(Math.abs(y)>.25)low.push(race+' '+w+' '+y.toFixed(2))}}}
   r.ok(!bad.length,'standing, walking, running, on guard and blocking, both his hands are on it: '+([...new Set(bad)].slice(0,8).join()||'5 builds, 5 weapons'));r.ok(!low.length,'at ease its point is on the ground before him: '+([...new Set(low)].slice(0,8).join()||'great sword, big axe, hammer'));
   r.ok(!one.twice,'with a shield on his arm he has one hand for it')}

  // ---- the map's people at rest and at work (the owner, 2026-12-24: "I still see some animations like sit, etc that still have ani 3d
  //      model or animation"): seated, kneeling, at the music, lying; each a round that moves a little and comes back to where it began
  {const hipY=R.hip.userData.y,pos=(K,b)=>{K.hip.updateMatrixWorld(true);b.getWorldPosition(v);return [v.x,v.y,v.z]},span=(K,c,b)=>{let lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let i=0;i<16;i++){K.act(c,i/16);const p=pos(K,b);for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}}return Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])};
   r.ok(['rest','crouch','play','lie'].every(c=>RIG_CLIPS[c]&&RIG_CLIPS[c][0]>=8&&RIG_CLIPS[c][1]),'seated, kneeling, playing and lying are each a round of several pictures');
   const bad=[],still=[],open=[];for(const race of ['human','elf','dwarf','orc','goblin'])for(const c of ['rest','rest:cross','rest:warm','crouch','crouch:pray','crouch:search','play','lie','lie:borne']){const K=mk({race,weapon:null}),h=K.hip.userData.y,low=c.startsWith('rest')?.45:c.startsWith('crouch')?.75:c==='lie'?.4:9;
     for(let i=0;i<8;i++){K.act(c,i/8);const p=pos(K,K.hip),f=K.legs.map(l=>pos(K,l.foot)[1]);if(p[1]>low*h||p.some(x=>x!==x))bad.push(race+' '+c+' hip '+p[1].toFixed(1));if(c!=='lie:borne'&&c!=='lie'&&Math.min(...f)<-.3)bad.push(race+' '+c+' foot '+Math.min(...f).toFixed(2))}
     K.act(c,0);const a=pos(K,K.head);K.act(c,1);const z=pos(K,K.head);if(Math.hypot(a[0]-z[0],a[1]-z[1],a[2]-z[2])>.01)open.push(race+' '+c);
     if(c!=='lie:borne'&&span(K,c,K.head)+span(K,c,K.arms[0].hand)<.05)still.push(race+' '+c)}
   r.ok(!bad.length,'seated or kneeling he is down on the ground, his feet not under it: '+([...new Set(bad)].slice(0,6).join()||'5 builds, 9 stances'));
   r.ok(!open.length,'each comes round to where it began: '+(open.join()||'no jump at its end'));r.ok(!still.length,'and he moves at each (his breath, his hands, his head): '+(still.join()||'all'));
   const K=mk({weapon:null}),knee=c=>{K.act(c,0);return Math.abs(pos(K,K.legs[0].shin)[0]-pos(K,K.legs[1].shin)[0])};r.ok(knee('rest:cross')>1.5*knee('rest'),'cross-legged his knees are out to his sides: '+knee('rest:cross').toFixed(1)+' apart, '+knee('rest').toFixed(1)+' with them drawn up');
   const hands=(c,t)=>{K.act(c,t);const a=pos(K,K.arms[0].hand),b=pos(K,K.arms[1].hand);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])},pr=hands('crouch:pray',.3),hy=pos(K,K.arms[0].hand)[1]-pos(K,K.hip)[1],ea=hands('idle',0);
   r.ok(pr<.6*ea&&hy>0,'at his prayer his hands are together before him: '+pr.toFixed(2)+' apart ('+ea.toFixed(2)+' at ease), '+hy.toFixed(1)+' over his hips');
   // (the one who sees to a horse: on his feet, his hand going to and fro)
   K.act('tend',0);const ta=pos(K,K.arms[0].hand),th=pos(K,K.hip)[1];K.act('tend',1);const tb=pos(K,K.arms[0].hand);r.ok(Math.hypot(ta[0]-tb[0],ta[1]-tb[1],ta[2]-tb[2])<.01&&span(K,'tend',K.arms[0].hand)>.3&&th>.85*hipY,'grooming a horse he stands, his hand goes along it and back: '+span(K,'tend',K.arms[0].hand).toFixed(2));
   K.act('lie',.3);const hd=pos(K,K.head)[1];K.act('lie:borne',.3);const up=pos(K,K.head)[1];r.ok(hd<.4*hipY&&up>hipY,'lying, his head is on the ground ('+hd.toFixed(1)+'); borne, at his bearers\' shoulders ('+up.toFixed(1)+')');
   const A=mk({weapon:'axe'});A.act('idle',0);A.hip.updateMatrixWorld(true);const g0=A.arms[0].hand.getWorldPosition(new T.Vector3()).sub(A.arms[0].upper.getWorldPosition(v)).length();A.act('crouch',.3);A.hip.updateMatrixWorld(true);const g1=A.arms[0].hand.getWorldPosition(new T.Vector3()).sub(A.arms[0].upper.getWorldPosition(v)).length();
   r.ok(Math.abs(g0-g1)<.5*g0,'a tool in his hand stays in it as he kneels');
   const L=mk({weapon:'lute'});L.act('play',.2);L.hip.updateMatrixWorld(true);const lg=L.grip.getWorldPosition(new T.Vector3()),lh=pos(L,L.arms[1].hand);r.ok(Math.hypot(lg.x-lh[0],lg.y-lh[1],lg.z-lh[2])<5&&span(L,'play',L.arms[0].hand)>.05,'a lute is held across him in both hands, and strummed')}

  // ---- the way he is shown facing on the march: his sidesteps smoothed, a turn made
  {let d=0,far=0,swing=0;for(let i=0;i<120;i++){const to=(i/8|0)%2?.65:0,was=d;d=marchTurn(d,to,1/60*.4);if(i>60)swing=Math.max(swing,Math.abs(d-was))}r.ok(swing<.05,'a sidestep one way and back swings him '+swing.toFixed(3)+' rad a picture, not .65');
   d=3;for(let i=0;i<150;i++)d=marchTurn(d,-3,1/60*.4);far=Math.abs(Math.atan2(Math.sin(d+3),Math.cos(d+3)));r.ok(far<.02&&d>3,'he comes round to the way he goes, by the shorter side');r.ok(marchTurn(undefined,1,.1)===1,'new, he faces as he goes')}

  // ---- no draw of Math.random
  {let draws=0;const R0=Math.random,K=mk({weapon:'sword'}),U=new Units3D({scene:new T.Scene(),r:null},new T.Scene(),null,()=>0,null);Math.random=()=>{draws++;return R0()};
   for(const c of ['walk','run','walk:1','run:1','idle','guard','stun','hit:front','hit:left','reel:back','reel:right','rest','rest:cross','rest:warm','crouch','crouch:pray','crouch:search','play','lie','lie:borne','tend'])for(let i=0;i<8;i++)K.act(c,i/8);
   B={t:5};Units3D.hurt({hitAt:4.9},0,null);B=null;U.clock=1;U.pace({},true,false);Soundscape.foot(3,4);Math.random=R0;
   r.ok(draws===0,'none of it draws from Math.random: '+draws)}
}
