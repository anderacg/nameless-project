'use strict';
/* ---------- a body's keyed motions in 3D (the owner, 2026-12-22: "Can you make those skeleton rigging reusable?"). One way to move
   any body that stands on two legs (rig3d.js: your hero, a soldier, a champion, every race's build): a motion is a few keys, each
   where his hands go, how what he holds lies, how he turns and leans, where his hips and his feet are. His arms and legs are bent
   to reach them (rig3d.js limb), so his feet stay where they stand while his weight moves, both his hands keep a two-handed
   weapon, and its point stays out of the ground. Its numbers are in arm's and leg's lengths, so one motion fits every build.
   A motion: {s: how long it lasts, s; back: from this far through it he comes back to how he stood (else from its last key, or
   .7); all: channels every key of it has; k: its keys in order, each [how far through (0 to 1), how he comes to it, what it is]}: 'in' faster and faster (a strike),
   'out' slowing (a follow-through), 'io' both, 'lin' evenly; what it is, channels over how he stands ready for his hold.
   The blows are such motions (blows3d.js); another kind (a parry, a dodge, a spell's cast, a cheer) is a table of its own, played
   by Motion3D.play as theirs are (blows3d.js act; rig3d.js act for a soldier's baked clip). MOTION3D.shots are such: a spell's
   cast and a javelin's throw; MOTION3D.hit, reel and dodge: a man struck, one rocked back on his feet, one out of a blow's way.
   A key's channels (MOTION3D.stand.all names them all):
   rx ry rz  his right hand from its shoulder, in arm's lengths: out from his side, up, before him
   wt wh ws  his weapon: tilted from upright (a quarter turn level), turned to his left, spun about itself (its edge)
   lx ly lz  his left hand; lh: on his weapon instead (0 to 1), lg along it from his right hand (rig units)
   vt vh vs  what his left hand holds (a second weapon, a shield), as his weapon
   bx by bz  his trunk bent forward, turned to his left, tipped
   hd hf hs  his hips: dropped, moved forward, moved to his left (leg's lengths); ht: all of him turned; hop: off the ground
   fl fr fw  his feet: the left and the right before him (leg's lengths), how far apart; ul ur: lifted
   nod       his head bowed (it keeps to his foe as his trunk turns)
   ---------- */
// (his trunk square to the way he faces, as his guard has it: one struck is not turned by it)
const SQUARE={by:0};
const MOTION3D={
  // (a weapon's striking face, spun from a blade's: a hammer's head is across it)
  edge:{hammer:1.57},
  // (how he stands ready, by his hold; shield: his shield arm's, over it)
  stand:{
    all:{rx:.1,ry:-.5,rz:.5,wt:.8,wh:.25,ws:0,lx:.14,ly:-.78,lz:.28,lh:0,lg:0,vt:0,vh:0,vs:0,bx:.1,by:-.3,bz:0,hd:.06,hf:0,hs:0,ht:0,hop:0,fl:.2,fr:-.2,fw:1.5,ul:0,ur:0,nod:0},
    blade:{},
    hafted:{wt:.55,ws:-1.57},
    heavy:{rx:0,ry:-.62,rz:.42,wt:.65,wh:.3,ws:-1.57,lh:1,lg:-1.15},
    pole:{rx:.14,ry:-.74,rz:.12,wt:1.5,wh:.1},
    pole2:{rx:.16,ry:-.7,rz:-.08,wt:1.5,wh:.3,lh:1,lg:3.4,by:-.5},
    none:{rx:.18,ry:-.2,rz:.5,lx:.12,ly:-.15,lz:.66,by:-.35},
    dual:{lx:.16,ly:-.5,lz:.5,vt:.8,vh:-.25},
    shield:{lx:-.04,ly:-.36,lz:.6,vh:.4}
  },
  /* a shot that is no bow's, in two motions (rig3d.js act): aim, held at its end while he aims, and loose, from there. staff: a
     spell cast, his staff raised and then thrown forward at his foe, his open hand before him; throw: a javelin (an axe, a knife)
     drawn back by his ear, his other hand at his mark, and hurled with his whole body */
  /* struck (the owner, 2026-12-22: "add animation such as being hit or knockback (without turning entire body)"; 2026-12-24: "Make
     units animation when getting hit like shaking or dodging or something rather than turn a whole body"): he keeps the way he faces
     (unit3d.js footing) and his feet, his trunk not turned either (SQUARE), and his trunk, his head and his arms take it, by the way
     the blow went against the way he faces. hit: a blow that hurts him: jolted the way it went, then shaken, to and fro and less each
     time; hunch: another way to take one from before him, ducked behind his arms, shaking; reel: one that rocks him back on his feet
     (a stagger, a throw that does not fell him), a step and another the way it went, his arms out for his balance; dodge: a blow
     let go by, his hips and his trunk swayed clear of it, down on his knees, a foot out to bear him. front: from before him, thrown
     back; back: from behind, pitched forward; left, right: thrown (or swayed) to that side of him */
  hit:{
    front:{s:.42,back:.8,all:SQUARE,k:[[.12,'out',{bx:-.34,bz:.05,nod:-.3,hd:.1,hf:-.12,rx:.3,ry:-.32,rz:.3,wt:1.15,lx:.34,ly:-.4,lz:.2,fr:-.36,ur:.05}],
      [.3,'io',{bx:.24,bz:-.09,nod:.22,hd:.15,hf:-.05,rx:.2,ry:-.42,rz:.4,wt:1,lx:.24,ly:-.5,lz:.3,fr:-.36}],
      [.47,'io',{bx:-.1,bz:.08,nod:-.12,hd:.13,hf:-.08,rx:.2,ry:-.42,rz:.4,wt:1,lx:.24,ly:-.6,lz:.26,fr:-.34}],
      [.64,'io',{bx:.17,bz:-.04,nod:.1,hd:.1,rx:.16,ry:-.46,rz:.44,lx:.2,ly:-.66,lz:.28,fr:-.3}]]},
    hunch:{s:.42,back:.8,all:SQUARE,k:[[.13,'out',{bx:.34,bz:-.12,nod:.42,hd:.24,hf:-.14,rx:.1,ry:-.2,rz:.45,wt:.5,lx:.1,ly:-.12,lz:.5,fr:-.4}],
      [.29,'io',{bx:.28,bz:.13,nod:.36,hd:.22,hf:-.12,hs:.05,rx:.1,ry:-.24,rz:.45,wt:.55,lx:.1,ly:-.16,lz:.5,fr:-.4}],
      [.45,'io',{bx:.32,bz:-.09,nod:.3,hd:.2,hf:-.1,hs:-.04,rx:.1,ry:-.3,rz:.46,wt:.6,lx:.1,ly:-.26,lz:.48,fr:-.38}],
      [.62,'io',{bx:.22,bz:.05,nod:.16,hd:.14,hf:-.05,rx:.1,ry:-.4,rz:.48,wt:.7,lx:.12,ly:-.45,lz:.4,fr:-.3}]]},
    back:{s:.42,back:.8,all:SQUARE,k:[[.12,'out',{bx:.46,nod:.32,hd:.12,hf:.12,rx:.2,ry:-.55,rz:.6,wt:1.2,lx:.26,ly:-.6,lz:.55,fl:.42,ul:.05}],
      [.3,'io',{bx:-.06,bz:.09,nod:-.2,hd:.15,hf:.06,rz:.5,lz:.4,fl:.42}],
      [.47,'io',{bx:.3,bz:-.07,nod:.16,hd:.14,hf:.09,rz:.55,lz:.45,fl:.4}],
      [.64,'io',{bx:.04,bz:.04,nod:-.06,hd:.1,rz:.5,lz:.34,fl:.32}]]},
    left:{s:.42,back:.8,all:SQUARE,k:[[.12,'out',{bz:-.32,nod:-.05,hs:.12,hd:.1,rx:.34,ry:-.3,rz:.35,wt:1.1,lx:.4,ly:-.4,lz:.2,fw:2,ul:.05}],
      [.3,'io',{bx:.16,bz:.2,nod:.1,hs:.04,hd:.14,rx:.2,lx:.25,fw:2}],
      [.47,'io',{bz:-.15,hs:.1,hd:.12,fw:1.95}],[.64,'io',{bz:.08,hs:.04,hd:.1,fw:1.8}]]},
    right:{s:.42,back:.8,all:SQUARE,k:[[.12,'out',{bz:.32,nod:-.05,hs:-.12,hd:.1,rx:.4,ry:-.3,rz:.3,wt:1.1,lx:.34,ly:-.4,lz:.25,fw:2,ur:.05}],
      [.3,'io',{bx:.16,bz:-.2,nod:.1,hs:-.04,hd:.14,rx:.2,lx:.25,fw:2}],
      [.47,'io',{bz:.15,hs:-.1,hd:.12,fw:1.95}],[.64,'io',{bz:-.08,hs:-.04,hd:.1,fw:1.8}]]}
  },
  dodge:{
    back:{s:.3,back:.62,all:SQUARE,k:[[.34,'out',{bx:-.42,nod:.24,hd:.2,hf:-.36,rx:.3,ry:-.4,rz:.35,wt:1,lx:.34,ly:-.4,lz:.3,fr:-.62}],[.56,'io',{bx:-.3,nod:.2,hd:.22,hf:-.3,rx:.24,ry:-.42,rz:.4,lx:.28,ly:-.45,lz:.32,fr:-.6}]]},
    left:{s:.3,back:.62,all:SQUARE,k:[[.34,'out',{bx:.2,bz:-.4,nod:.1,hs:.38,hd:.26,rx:.2,ry:-.4,rz:.4,lx:.4,ly:-.35,lz:.2,fw:2.7}],[.56,'io',{bx:.22,bz:-.3,nod:.1,hs:.34,hd:.24,rx:.18,ry:-.42,rz:.42,lx:.34,ly:-.42,lz:.24,fw:2.6}]]},
    right:{s:.3,back:.62,all:SQUARE,k:[[.34,'out',{bx:.2,bz:.4,nod:.1,hs:-.38,hd:.26,rx:.4,ry:-.35,rz:.3,lx:.2,ly:-.4,lz:.34,fw:2.7}],[.56,'io',{bx:.22,bz:.3,nod:.1,hs:-.34,hd:.24,rx:.34,ry:-.42,rz:.34,lx:.2,ly:-.44,lz:.34,fw:2.6}]]}
  },
  reel:{
    front:{s:.5,back:.72,all:SQUARE,k:[[.14,'out',{bx:-.4,nod:-.3,hd:.08,hf:-.16,rx:.4,ry:-.15,rz:.15,wt:1.3,lx:.42,ly:-.15,lz:.1,fr:-.5,ur:.1}],
      [.34,'io',{bx:-.3,nod:-.1,hd:.14,hf:-.3,rx:.42,ry:0,rz:.2,wt:1.2,lx:.45,ly:-.05,lz:.15,fr:-.55,fl:-.12,ul:.12}],
      [.56,'io',{bx:-.06,nod:.14,hd:.18,hf:-.24,rx:.25,ry:-.4,rz:.4,lx:.25,ly:-.6,lz:.3,fr:-.5,fl:-.08}]]},
    back:{s:.5,back:.72,all:SQUARE,k:[[.14,'out',{bx:.5,nod:.3,hd:.1,hf:.16,rx:.2,ry:-.4,rz:.7,wt:1.3,lx:.3,ly:-.4,lz:.7,fl:.5,ul:.1}],
      [.34,'io',{bx:.42,nod:.2,hd:.16,hf:.3,rx:.25,ry:-.3,rz:.6,lx:.3,ly:-.3,lz:.6,fl:.55,fr:.1,ur:.12}],
      [.56,'io',{bx:.2,nod:.1,hd:.18,hf:.24,fl:.5,fr:.08}]]},
    left:{s:.5,back:.72,all:SQUARE,k:[[.14,'out',{bz:-.4,nod:-.1,hs:.16,hd:.08,rx:.45,ry:-.1,rz:.3,wt:1.2,lx:.5,ly:-.1,lz:.2,fw:2.2,ul:.1}],
      [.34,'io',{bz:-.3,hs:.28,hd:.14,rx:.4,ry:0,rz:.3,lx:.45,ly:0,lz:.2,fw:2.4,ur:.1}],
      [.56,'io',{bz:-.08,hs:.22,hd:.18,fw:2.2}]]},
    right:{s:.5,back:.72,all:SQUARE,k:[[.14,'out',{bz:.4,nod:-.1,hs:-.16,hd:.08,rx:.5,ry:-.1,rz:.2,wt:1.2,lx:.45,ly:-.1,lz:.3,fw:2.2,ur:.1}],
      [.34,'io',{bz:.3,hs:-.28,hd:.14,rx:.45,ry:0,rz:.2,lx:.4,ly:0,lz:.3,fw:2.4,ul:.1}],
      [.56,'io',{bz:.08,hs:-.22,hd:.18,fw:2.2}]]}
  },
  shots:{
    staff:{aim:{s:1,back:1,k:[[.45,'out',{rx:.22,ry:.25,rz:.3,wt:.25,wh:0,lh:0,lx:.12,ly:-.2,lz:.7,by:-.2,bx:-.04}],[1,'io',{rx:.26,ry:.5,rz:.12,wt:.1,wh:0,lh:0,lx:.1,ly:-.05,lz:.8,by:-.45,bx:-.1,hf:-.05}]]},
      loose:{s:.3,k:[[0,'lin',{rx:.26,ry:.5,rz:.12,wt:.1,wh:0,lh:0,lx:.1,ly:-.05,lz:.8,by:-.45,bx:-.1,hf:-.05}],[.35,'in',{rx:.05,ry:.12,rz:.92,wt:1.15,wh:0,lh:0,lx:.45,ly:-.5,lz:-.1,by:.3,bx:.22,hf:.14,fl:.4,hd:.1}],
        [.6,'out',{rx:.05,ry:.05,rz:.95,wt:1.3,wh:0,lh:0,lx:.5,ly:-.55,lz:-.2,by:.36,bx:.25,hf:.16,fl:.4,hd:.11}]]}},
    throw:{aim:{s:1,back:1,k:[[.45,'out',{rx:.3,ry:.3,rz:-.1,wt:1.45,wh:0,lh:0,lx:.1,ly:-.1,lz:.7,by:-.6}],[1,'io',{rx:.3,ry:.42,rz:-.4,wt:1.4,wh:0,lh:0,lx:.05,ly:.05,lz:.85,by:-.85,bx:-.08,hf:-.1}]]},
      loose:{s:.3,k:[[0,'lin',{rx:.3,ry:.42,rz:-.4,wt:1.4,wh:0,lh:0,lx:.05,ly:.05,lz:.85,by:-.85,bx:-.08,hf:-.1}],[.3,'in',{rx:.1,ry:.3,rz:.92,wt:1.75,wh:0,lh:0,lx:.4,ly:-.5,lz:-.1,by:.45,bx:.28,hf:.2,fl:.45,hd:.12}],
        [.6,'out',{rx:-.1,ry:-.3,rz:.75,wt:2.3,wh:0,lh:0,lx:.5,ly:-.5,lz:-.3,by:.7,bx:.36,hf:.22,fl:.45,hd:.14}]]}}
  }
};
class Motion3D{
  static ease={lin:u=>u,in:u=>u*u,out:u=>1-(1-u)*(1-u),io:u=>u*u*(3-2*u)};
  // (how a body holds what is in his hands. One hand for it only (a shield or a torch in his other, or his reins): a pole couched,
  // a heavy weapon swung as a hafted one)
  static hold(r){const k=r.hold3,one=r.shield||r.flame||r.tome||!!r.L.mount;return k==='none'?'none':r.off?'dual':k==='pole'||k==='lance'?one?'pole':'pole2':k==='heavy'?one?'hafted':'heavy':k==='hafted'?k:'blade'}
  // (how he stands ready: every channel)
  static stand(r){const S=MOTION3D.stand,h=Motion3D.hold(r),key=h+(r.shield?'s':''),M=Motion3D.stands||(Motion3D.stands=new Map());let P=M.get(key);if(!P)M.set(key,P={...S.all,...S[h],...(r.shield?S.shield:null)});return P}
  // (its scratch, made when Three.js is there)
  static get kit(){const T=THREE;return Motion3D.tools||(Motion3D.tools={q:new T.Quaternion(),x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),v:new T.Vector3(),w:new T.Vector3(),m:new T.Matrix4()})}
  // (a joint turned as a weapon lies: tilted t from upright, turned h to his left, spun s about itself)
  static lie(b,t,h,s){const K=Motion3D.kit;b.quaternion.setFromAxisAngle(K.y,h).multiply(K.q.setFromAxisAngle(K.x,t)).multiply(K.q.setFromAxisAngle(K.y,s))}
  // (a hand kept as his trunk is, whatever his arm does: what it holds lies as it is told)
  static level(a){a.hand.quaternion.copy(a.upper.quaternion).multiply(a.elbow.quaternion).invert()}
  // (where an arm's hand is from its shoulder, as it is bent now)
  static hand(a,v){return v.copy(a.hand.position).applyQuaternion(a.elbow.quaternion).add(a.elbow.position).applyQuaternion(a.upper.quaternion)}
  // (how far his weapon's point is up it from his hand: his body's own corners')
  static tip(r){if(r.tip==null){const j=r.bones.indexOf(r.grip),y=r.grip.userData.y,A=r.geo&&r.geo.attributes,P=r.points||A.position.array,J=r.joints||A.skinIndex.array;let m=0;for(let i=0;i<P.length/3;i++)if(J[i*4]===j)m=Math.max(m,P[i*3+1]-y);r.tip=m}return r.tip}
  // (his weapon's point kept out of the ground: his weapon tilted up (P.wt) till its point is on it)
  static ground(r,P){
    const n=Motion3D.tip(r),M=Motion3D.kit.m,e=M.elements;if(!n)return;
    for(let i=0;i<2;i++){
      M.identity();for(let b=r.grip;b;b=b===r.hip?null:b.parent){b.updateMatrix();M.premultiply(b.matrix)}
      const ay=e[5]/(Math.hypot(e[4],e[5],e[6])||1),y=e[13];if(y+ay*n>=0||y<=0)return;
      P.wt-=Math.acos(Math.max(-1,Math.min(1,ay)))-Math.acos(Math.max(-1,-y/n));Motion3D.lie(r.grip,P.wt,P.wh,P.ws+(MOTION3D.edge[r.weapon]||0))
    }
  }
  /* a body bent to P: his trunk, his head, his hips (legs: not while he walks, his legs are his step's), his right hand and his
     weapon, his left hand (on his weapon, lh), and his feet where they are planted */
  static wear(r,P,legs=true){
    const [R,L]=r.arms,arm=R.elbow.position.length()+R.hand.position.length(),g=r.build.gear||1,stoop=r.build.stoop||0;
    const l0=r.legs[0],leg=l0.shin.position.length()+l0.foot.position.length(),ankle=l0.foot.userData.y,H=r.hip,c=Math.cos(P.ht),s=Math.sin(P.ht),x=P.hs*leg,z=P.hf*leg,y=ankle+leg*(1-P.hd+P.hop),K=Motion3D.kit;
    r.body.rotation.set(stoop+P.bx,P.by,P.bz);r.head.rotation.set(-stoop-.08+P.nod-.5*P.bx,-.8*P.by,-.5*P.bz);
    if(legs){H.rotation.set(0,P.ht,0);H.position.set(c*x+s*z,y,-s*x+c*z)}
    r.limb(R.upper,R.elbow,R.hand,-P.rx*arm,P.ry*arm,P.rz*arm,1);Motion3D.level(R);Motion3D.lie(r.grip,P.wt,P.wh,P.ws+(MOTION3D.edge[r.weapon]||0));Motion3D.ground(r,P);
    let lx=P.lx*arm,ly=P.ly*arm,lz=P.lz*arm;
    if(P.lh>0){
      const st=Math.sin(P.wt),n=P.lg*g,a=R.upper.position,b=L.upper.position,h=Motion3D.hand(R,K.v);
      lx+=(a.x+h.x+st*Math.sin(P.wh)*n-b.x-lx)*P.lh;ly+=(a.y+h.y+Math.cos(P.wt)*n-b.y-ly)*P.lh;lz+=(a.z+h.z+st*Math.cos(P.wh)*n-b.z-lz)*P.lh;
      r.limb(L.upper,L.elbow,L.hand,lx,ly,lz,1);
      // (his left hand short of its place on it: his weapon brought to his hand, so both keep it)
      const e=Motion3D.hand(L,K.w),dx=(e.x-lx)*P.lh,dy=(e.y-ly)*P.lh,dz=(e.z-lz)*P.lh;
      if(dx*dx+dy*dy+dz*dz>.01){r.limb(R.upper,R.elbow,R.hand,h.x+dx,h.y+dy,h.z+dz,1);Motion3D.level(R)}
    }else r.limb(L.upper,L.elbow,L.hand,lx,ly,lz,1);
    Motion3D.level(L);Motion3D.lie(r.hold,P.vt,P.vh,P.vs);
    if(!legs)return;
    for(const l of r.legs){
      const left=l.s>0,up=left?P.ul:P.ur,o=l.thigh.position.x,f=r.limb(l.thigh,l.shin,l.foot,o*P.fw-x-o,ankle+up*leg-y,(left?P.fl:P.fr)*leg-z,-1);
      // (his foot flat, its toes a little out; down at the toes when lifted or when his leg is at its full length)
      l.foot.quaternion.copy(l.thigh.quaternion).multiply(l.shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.y,l.s*.12)).multiply(K.q.setFromAxisAngle(K.x,Math.min(.9,f.over*.5+up*1.4)))
    }
  }
  // (a motion's keys for a body: each every channel, over how he stands ready)
  static keys(r,D){
    const key=Motion3D.hold(r)+(r.shield?'s':''),A=Motion3D.made||(Motion3D.made=new WeakMap());let M=A.get(D);if(!M)A.set(D,M=new Map());let K=M.get(key);
    if(!K){const S=Motion3D.stand(r);M.set(key,K=D.k.map(([t,e,...parts])=>({t,e:Motion3D.ease[e],P:Object.assign({},S,D.all,...parts)})))}
    return K
  }
  // (where a motion is at t, into P: before its first key, that key; past its last, the last)
  static at(K,t,P=Motion3D.P||(Motion3D.P={})){
    let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;
    const a=K[i],b=K[Math.min(i+1,K.length-1)],u=t<=a.t||a===b?0:b.e((t-a.t)/(b.t-a.t));
    for(const c in a.P)P[c]=a.P[c]+(b.P[c]-a.P[c])*u;
    return P
  }
  /* a body in the motion D at t (0 to 1): from how he stands now into its first key, through its keys, and from back on, back to
     how he stands. legs: his own in it (false, walking or riding); from: how he stood as it began (rig3d.js keep), if not as now */
  static play(r,D,t,legs=true,from=null){
    const K=Motion3D.keys(r,D),base=r.keep(Motion3D.base||(Motion3D.base=[])),t0=K[0].t,back=D.back??Math.max(.7,K[K.length-1].t),io=Motion3D.ease.io;
    Motion3D.wear(r,Motion3D.at(K,t),legs);
    if(t<t0)r.mix(from||base,1-io(t/t0));else if(t>back)r.mix(base,io((t-back)/(1-back)))
  }
}

// The same keys drive the hero and the baked troop poses. A rider keeps the saddle.
class Guard3D{
  static moves=new Map();
  static contact(u,kind,L){
    const held=u.hero&&Defence.manual.get(u),manual=held&&held.at>=(u.defAt??-1)&&B.t-held.at<DEFENCE.anim;
    if(u.stun>0||!manual&&kind!=='block'&&kind!=='parry')return null;
    const at=manual?held.at:u.defAt;
    if(at==null||at>B.t||u.atkAt>at||u.hitAt>at||u.reelAt>at)return null;
    const heavy=manual?held.heavy:u.defV==='push'||Defence.heavy.has(u);
    const low=!manual&&u.defH==='low',shield=shieldLook(L)&&(manual||kind==='block');
    const clip=(shield?'cover:':'parry:')+(low?'low':'high')+(heavy&&!reducedMotion()?'+':'');
    const p=this.now||(this.now={});
    p.clip=clip;p.t=reducedMotion()?.22:Math.min(1,(B.t-at)/DEFENCE.anim);
    return p
  }
  // Project the first raised guard once. Each spark keeps flying from that point.
  static pending(u){
    const p=Clash.contact.get(u);
    if(p&&p.h==null&&B.t-p.at>=.05&&B.t-p.at<.16)return p
  }
  static anchor(p,P,floor){
    const w=B.world,k=w?w.scale:1;
    p.dx=(P.x-(w?w.x0:0))*k-p.x;p.dy=(P.z-(w?w.y0:0))*k-p.y;
    p.h=Math.max(0,(P.y-floor)*k)
  }
  static point(r,shield,out){
    const joint=shield?r.hold:r.grip;
    out.set(0,shield?.5:Motion3D.tip(r)*.46,shield?.78:0).applyMatrix4(joint.matrixWorld)
  }
  static spark(c,x,y,vx,vy,life){
    const speed=Math.hypot(vx,vy)||1,dx=vx/speed,dy=vy/speed;
    const len=.8+Math.min(1.7,speed*.045);
    c.globalAlpha=Math.min(1,life*5);
    c.beginPath();c.moveTo(x+dx*.55,y+dy*.55);
    c.lineTo(x-dy*.35,y+dx*.35);c.lineTo(x-dx*len,y-dy*len);c.lineTo(x+dy*.35,y-dx*.35);
    c.closePath();c.fill()
  }
  static turn(u,dir,twist,limit,t){
    const from=Defence.bearing.get(u);
    if(from==null)return twist;
    const a=from-dir,target=Math.max(-limit,Math.min(limit,Math.atan2(Math.sin(a),Math.cos(a))));
    const w=Math.max(0,Math.min(1,t/.16,(1-t)/.28));
    return twist+(target-twist)*w*w*(3-2*w)
  }
  static motion(clip){
    let m=this.moves.get(clip);if(m)return m;
    const shield=clip.startsWith('cover:'),low=clip.includes(':low'),heavy=clip.endsWith('+');
    const meet=shield?
      {lx:-.29,ly:low?-.5:.04,lz:.88,vt:low?.19:-.13,vh:.08,by:-.21,rx:.26,ry:-.42,rz:.32,wt:.5}:
      {rx:-.09,ry:low?-.53:.12,rz:.81,wt:low?1.88:1.14,wh:1.19,by:.24,bz:-.08};
    const give=shield?
      {lz:heavy?.44:.62,ly:meet.ly-.07,vt:meet.vt-.15,by:-.38}:
      {rx:.17,rz:heavy?.44:.61,wt:meet.wt-.32,wh:1.49,by:-.08};
    const clear=shield?
      {lx:-.17,lz:.72,by:-.31}:
      {rx:.59,ry:low?-.35:.03,rz:.48,wt:low?1.46:.83,wh:.46,by:-.51,bz:.11};
    const plant={hd:.1,hf:.05,fl:.24,fr:-.22,fw:1.46,bx:.19,nod:.12};
    const rock=heavy?{hd:.19,hf:-.21,bx:-.23,fr:-.39,ur:.13,nod:.23}:{hd:.12,hf:-.06,bx:.01};
    const catchStep=heavy?{hd:.22,hf:-.27,fl:.11,fr:-.57,bx:.04,nod:.2}:{hd:.11,hf:-.04,bx:.1};
    m={back:.72,k:[[.16,'out',plant,meet],[.36,'out',plant,meet,give,rock],
      [.57,'io',plant,meet,clear,catchStep],[.72,'io',plant,meet,clear,{hd:.13,hf:-.08,fr:heavy?-.39:-.22,ur:heavy?.08:0}]]};
    this.moves.set(clip,m);return m
  }
  static play(r,clip,t,legs){
    Motion3D.play(r,this.motion(clip),t,legs);
    if(r.twice)r.both(CARRY[r.twice].guard[6])
  }
}
