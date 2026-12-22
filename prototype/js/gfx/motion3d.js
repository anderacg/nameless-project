'use strict';
/* ---------- a body's keyed motions in 3D (the owner, 2026-12-22: "Can you make those skeleton rigging reusable?"). One way to move
   any body that stands on two legs (rig3d.js: your hero, a soldier, a champion, every race's build): a motion is a few keys, each
   where his hands go, how what he holds lies, how he turns and leans, where his hips and his feet are. His arms and legs are bent
   to reach them (rig3d.js limb), so his feet stay where they stand while his weight moves, both his hands keep a two-handed
   weapon, and its point stays out of the ground. Its numbers are in arm's and leg's lengths, so one motion fits every build.
   A motion: {s: how long it lasts, s; back: from this far through it he comes back to how he stood (else from its last key, or
   .7); k: its keys in order, each [how far through (0 to 1), how he comes to it, what it is]}: 'in' faster and faster (a strike),
   'out' slowing (a follow-through), 'io' both, 'lin' evenly; what it is, channels over how he stands ready for his hold.
   The blows are such motions (blows3d.js); another kind (a parry, a dodge, a spell's cast, a cheer) is a table of its own, played
   by Motion3D.play as theirs are (blows3d.js act; rig3d.js act for a soldier's baked clip).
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
  }
};
class Motion3D{
  static ease={lin:u=>u,in:u=>u*u,out:u=>1-(1-u)*(1-u),io:u=>u*u*(3-2*u)};
  // (how a body holds what is in his hands)
  static hold(r){const k=r.hold3;return k==='none'?'none':r.off?'dual':k==='pole'||k==='lance'?r.shield||r.flame?'pole':'pole2':k==='heavy'||k==='hafted'?k:'blade'}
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
    if(!K){const S=Motion3D.stand(r);M.set(key,K=D.k.map(([t,e,...parts])=>({t,e:Motion3D.ease[e],P:Object.assign({},S,...parts)})))}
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
