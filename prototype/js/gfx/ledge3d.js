/* A man over an edge in the 3D view, up it or down it, by its own height (the owner, 2027-01-01: "Improve the climbing animation to
   match with the edge or ledge height rather than fixed 1 animation and make sure the animation is not weird climbing in the air").
   Nothing here is one drawn clip: where he is (path) and how he stands (act) are both reckoned from the face's height H and how far it
   runs back to its edge, R (0 sheer: the land is drawn with a bank a step wide), figure px, and his own legs and arms. Up: he comes to the face and keeps to it, his hands on its edge (too high to reach, hand over hand up
   it), his feet on the face as he rises, his knee over, and he stands up and steps on. A low one is a high step, no hand on it. Down:
   he gathers himself at the edge, drops clear of the face and lands, his knees taking it by the height. Lower (the owner, 2027-01-01: "Drop
   down also not only jump right? Imagine heavy armor jumping."): in plate, or over a face too high to jump, he sits down on its edge, his feet
   down it and a hand on it behind him, slides down and stands up; a low one he steps down. His feet are on the ground,
   the face or the top all the way. gfx/marchdraw.js marchAct keeps his move (where its face is, how far through it he is); gfx/rig3d.js
   act('ledge:up:14:8', t) bakes the pose like any other (RIG_CLIPS). Loaded after rig3d.js.
   LEDGE3D: span, the ground a move takes, game px and more per px of its height; tail, how much of the ground he walks goes to
   making up what he fell behind at the face; idle, px a second he goes on with it, stopped on the way; frames, its pictures; steep, the least height to its run he climbs, else
   he walks up it; up: hold, how far his middle keeps from a sheer face, near, from one that leans back from him, and lean, how soon it does; end, how far past the edge he stands up, figure px; rung, from one hold on the face to
   the next; knee, how high over his own feet he can put a foot; hands, the least height they help at; down: back, where he gathers himself before the
   edge, clear, past it as he drops, land, past the foot as he lands; end, past the foot as he is done;
   lower: step, the height stepped down by anyone, high, from which anyone lowers himself, leg, a man's leg; sit, slide, stand, its shares */
const LEDGE3D={on:true,span:{up:[4,.65],down:[4,.5],lower:[5,.8]},tail:.45,idle:9,frames:20,steep:1.1,
  up:{hold:2.9,near:.7,lean:1.6,end:6,rung:4.6,knee:5,hands:6.5},down:{back:1,clear:.8,land:1.6,end:6},
  lower:{step:6,high:20,leg:7.2,sit:[.04,.3],slide:[.34,.64],stand:[.66,.92]}};
class Ledge3D{
  static on(){return LEDGE3D.on&&typeof World3D!=='undefined'&&!!World3D.live()}
  // (0 to 1 from a to b, eased at both ends; lift: from rest, and still going at the end)
  static ease(a,b,q){const u=Math.max(0,Math.min(1,(q-a)/(b-a)));return u*u*(3-2*u)}
  static lift(a,b,q){const u=Math.max(0,Math.min(1,(q-a)/(b-a)));return u*u*(2-u)}
  // (how much of a climb it is: 0 a step, 1 as high as his chest)
  static climb(H){return Math.max(0,Math.min(1,(H-5)/8))}
  // (how far off the face his feet's middle keeps; where the face is at height y, from its edge)
  static hold(H,R){const U=LEDGE3D.up;return U.near+(U.hold-U.near)*Math.max(0,1-U.lean*R/H)}
  static face(H,R,y){return -R*Math.max(0,1-y/H)}
  /* where his feet's middle is at q (0 to 1) of a move over a face H high and R wide: z from its edge along his way, y over the lower ground */
  static path(how,H,q,O={},R=0){
    const E=Ledge3D.ease,c=Ledge3D.climb(H);
    if(how==='lower'){const l=LEDGE3D.lower.leg,a=Ledge3D.step(true,H,R,q,l,Ledge3D.fa||(Ledge3D.fa={})),b=Ledge3D.step(false,H,R,q,l,Ledge3D.fb||(Ledge3D.fb={}));O.z=(a.z+b.z)/2;O.y=(a.y+b.y)/2;return O}
    if(how==='up'){const U=LEDGE3D.up;O.y=H*E(.1,.6+.16*c,q);const h=Ledge3D.hold(H,R);O.z=Ledge3D.face(H,R,O.y)-h+(h+U.end)*Ledge3D.lift(.12+.36*c,1,q);return O}
    const D=LEDGE3D.down,[f,l]=Ledge3D.fall(H,R),u=Math.max(0,Math.min(1,(q-f)/(l-f)));
    O.y=H*(1-u*u);O.z=q<f?-D.back+(D.clear+D.back)*E(.08,f,q):q<l?D.clear+(R+D.land-D.clear)*u:R+D.land+(D.end-D.land)*(q-l)/(1-l);return O
  }
  // (a drop's shares: when his feet leave the edge, when they land)
  static fall(H,R=0){const f=.3;return[f,f+Math.min(.45,.14+.013*H+.012*R)]}
  // (how he goes down one H high: heavy, in plate (a unit's stats, or your own armour), as the water's rule has it: map.js armySwims)
  static way(H,heavy){const W=LEDGE3D.lower;return heavy||H<=W.step||H>=W.high?'lower':'down'}
  static heavy(type,S){return type==='hero'?itemArmor(P.gear.body)==='plate':inPlate(S)||/^comp_/.test(type)&&marchPlated(type)}
  // (lowering himself: how far down he sits for it, 0 a step; the face's ground at y, from its edge)
  static seat(H){return Ledge3D.ease(5,10,H)}
  static out(H,R,y){return R*Math.max(0,1-y/H)}
  // (his foot at q of it, lead his first, leg his leg's length: on the edge, over it onto the face, down it, and a step away from its foot)
  static step(lead,H,R,q,leg,O){
    const E=Ledge3D.ease,D=LEDGE3D.down,W=LEDGE3D.lower,o=lead?0:.07,s=lead?.9:-.9,a=E(W.sit[0]+o,W.sit[1]+o-.03,q),low=Math.max(0,H+1.5-leg*.9)*Ledge3D.seat(H)+(lead?0:.8),f=Math.min(H,low),d=E(W.slide[0],W.slide[1]-.04+o,q),e=E(W.stand[0]+o,W.stand[1]+o-.02,q);
    O.y=H+(f-H)*E(.35,1,a);let z=-D.back+s+(Ledge3D.out(H,R,f)+.5+D.back-s)*E(0,.5,a);
    if(d>0){O.y=f*(1-d);z=Ledge3D.out(H,R,O.y)+.5}
    O.z=z+(R+D.end+s-z)*e;O.y+=1.2*Math.sin(Math.PI*e);return O
  }
  // (the share of a climb at which the top is a knee's height over his feet)
  static knee(H,R){const U=LEDGE3D.up,o={};for(let q=.1;q<1;q+=.02)if(H-Ledge3D.path('up',H,q,o,R).y<=U.knee)return q;return .8}
  // (one of his holds on the face, y high: it stays on its rung while he rises past it, then goes up to the next; off, the hands' and
  // the feet's turns; out, how far off the face on its way)
  static rung(y,off,O){const g=LEDGE3D.up.rung,u=y/g+off,i=Math.floor(u),m=Ledge3D.ease(.5,1,u-i);O.y=Math.max(0,(i+m-off)*g);O.out=Math.sin(Math.PI*m);return O}
  // ---- how he stands at t of it: r his rig, how 'up' or 'down', H the height, R the run
  static act(r,how,H,R,t){
    r.act('walk',.25);const base=r.keep(Ledge3D.base||(Ledge3D.base=[])),p=Ledge3D.path(how,H,t,Ledge3D.at||(Ledge3D.at={}),R);
    how==='up'?Ledge3D.rise(r,H,R,t,p,base):how==='lower'?Ledge3D.sink(r,H,R,t,p,base):Ledge3D.drop(r,H,R,t);
    r.mix(base,Math.max(1-Ledge3D.ease(0,.1,t),Ledge3D.ease(.86,1,t)))
  }
  // (a foot put at (z, y) off his middle, its sole pitched)
  static foot(r,l,z,y,pitch){
    const h=r.hip.position,a=l.foot.userData.y,K=Motion3D.kit;
    r.limb(l.thigh,l.shin,l.foot,0,y+a-h.y-l.thigh.position.y,z-h.z-l.thigh.position.z,-1);
    l.foot.quaternion.copy(l.thigh.quaternion).multiply(l.shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.x,pitch))
  }
  // (his hips down by sit of his leg, his trunk leaning, his head up from it)
  static trunk(r,sit,lean,look){
    const H=r.hip,leg=H.userData.y-r.legs[0].foot.userData.y;H.rotation.set(0,0,0);H.position.set(0,H.userData.y-leg*sit,0);
    r.body.rotation.set(lean,0,0);r.head.rotation.set(-look,0,0)
  }
  static rise(r,H,R,t,p,base){
    const U=LEDGE3D.up,E=Ledge3D.ease,c=Ledge3D.climb(H),k0=Ledge3D.knee(H,R),bank=Math.atan(R/H)*(1-E(.5,.8,t))*E(0,.12,t),k1=k0+.17,n0=Math.max(k1-.04,.56),n1=Math.min(.96,n0+.22),o=Ledge3D.o||(Ledge3D.o={});
    const over=E(k0-.1,k1,t)*(1-E(k1,.9,t));
    Ledge3D.trunk(r,.05+.1*c*(1-E(.3,.6,t))*E(0,.1,t)+(.12+.16*c)*over,.16+.1*c+(.2+.45*c)*over+.6*bank,.1+.3*c*(1-over)-.1*over);
    // (his right foot first over the edge, then his left past it; till then on the ground, or on the face)
    for(const l of r.legs){
      const lead=l===r.legs[0],a=lead?k0:n0,b=lead?k1:n1,u=E(a,b,t);Ledge3D.rung(p.y-.4,lead?0:.5,o);
      const high=Math.min(1,o.y/1.5),z0=Ledge3D.face(H,R,o.y)+(-1+(lead?0:-.9)*(1-high))*(1-.5*Math.min(1,R/H))-.8*o.out*high,z=z0+((lead?2.2:6.6)-z0)*u,y=o.y+(H-o.y)*Math.min(1,u*1.5)+1.3*Math.sin(Math.PI*u);
      Ledge3D.foot(r,l,z-p.z,y-p.y,-.5*high*(1-u)+(u>0&&u<1?.35*Math.sin(Math.PI*u):0))
    }
    if(H<U.hands)return;
    // (his hands: on the edge, or on the face below it while it is out of his reach; off it once he is up)
    const M=r.tools.m,V=r.tools.h,arm=r.arms[0],reach=arm.upper.userData.y+(arm.upper.userData.y-arm.hand.userData.y)*.9,off=E(.56+.16*c,.74+.16*c,t);
    r.trunk(M).invert();
    for(const a of r.arms){
      const right=a===r.arms[0];let y=H+.35,z=right&&r.hold3!=='none'?.1:.9;
      if(H-p.y>reach-1.5){Ledge3D.rung(p.y,right?.25:.75,o);y=Math.min(H+.35,o.y+reach-3);z=y>=H?z:Ledge3D.face(H,R,y)-.35-.8*o.out}
      // (as high up it as his arm goes)
      const s=a.s*(r.build.arm?2.3:2.1),arm=(a.upper.userData.y-a.hand.userData.y)*.97,put=()=>V.set(s,y-p.y,z-p.z).applyMatrix4(M).sub(a.upper.position);
      for(put();V.length()>arm&&y-p.y>3.5;put()){y-=.4;z=Ledge3D.face(H,R,y)-.35}
      r.limb(a.upper,a.elbow,a.hand,V.x,V.y,V.z,1);
      const q=r.tools.q.copy(r.body.quaternion).multiply(a.upper.quaternion).multiply(a.elbow.quaternion).invert(),K=Motion3D.kit;a.hand.quaternion.copy(q);
      // (what he holds upright against the face, out of his way)
      if(right)r.grip.quaternion.copy(K.q.setFromAxisAngle(K.x,.3))
    }
    if(off>0){const i=b=>b.userData.i;for(const a of r.arms)for(const b of [a.upper,a.elbow,a.hand])b.quaternion.slerp(base[i(b)],off);r.grip.quaternion.slerp(base[i(r.grip)],off)}
  }
  // (his hips from standing to his seat on the edge, down along the face, and up again)
  static sink(r,H,R,t,p,base){
    const E=Ledge3D.ease,D=LEDGE3D.down,W=LEDGE3D.lower,c=Ledge3D.seat(H),h=r.hip,leg=h.userData.y-r.legs[0].foot.userData.y,a=E(...W.sit,t),b=E(...W.slide,t),e=E(...W.stand,t),o=Ledge3D.o||(Ledge3D.o={}),foot=r.legs[0].foot.userData.y;
    const y0=H+leg,y1=H+leg*(1-.8*c)-.25*H*(1-c),y2=leg*(1-.34*c-.1),y=y0+(y1-y0)*a+(y2-y1)*b+(leg-y2)*e,w=1.6*Math.max(0,1-R/6)*c,z=-D.back+(D.back+.4)*a+w*E(W.slide[0]-.1,W.slide[0]+.1,t)+(R+1.4)*b+(D.end-1.8-w)*e;
    Ledge3D.trunk(r,0,.1+.22*a*(1-b)*c+(.16+.22*c)*b*(1-e),.1*b);h.position.set(0,y+foot-p.y,z-p.z);
    for(const l of r.legs){Ledge3D.step(l===r.legs[0],H,R,t,leg,o);Ledge3D.foot(r,l,o.z-p.z,o.y-p.y,.3*E(.1,.25,t)*(1-E(.5,.62,t)))}
    // (a hand on the edge behind him, then on the face as he goes down it; both if he holds nothing)
    const on=E(.12,.26,t)*(1-E(.6,.76,t))*c;if(!(on>.01))return;
    const M=r.tools.m,V=r.tools.h;r.trunk(M).invert();
    for(const s of r.arms){
      if(s===r.arms[0]&&r.hold3!=='none')continue;
      const hy=Math.min(H+.35,y+2.2),hz=hy>=H?-1.2:Ledge3D.out(H,R,hy)+.25;V.set(s.s*3.1,hy-p.y,hz-p.z).applyMatrix4(M).sub(s.upper.position);r.limb(s.upper,s.elbow,s.hand,V.x,V.y,V.z,1);
      for(const q of [s.upper,s.elbow,s.hand]){const K=r.tools.q.copy(q.quaternion);q.quaternion.copy(base[q.userData.i]).slerp(K,on)}
    }
  }
  static drop(r,H,R,t){
    const E=Ledge3D.ease,[f,l]=Ledge3D.fall(H,R),d=Math.min(1,H/16),air=E(f-.04,f+.06,t)*(1-E(l-.04,l+.02,t)),land=E(l-.03,l+.05,t)*(1-E(l+.08,1,t)),gather=E(.05,f-.08,t)*(1-E(f-.06,f+.04,t));
    Ledge3D.trunk(r,.05+(.1+.18*d)*gather+(.14+.3*d)*land,.1+.25*d*gather+(.15+.3*d)*land-.05*air,-.15*gather+.1*land);
    for(const q of r.legs){const lead=q===r.legs[0];Ledge3D.foot(r,q,(lead?1.3:-1.4)*(1+.35*air),.7*air*(lead?1:1.6),.45*air)}
    // (his arms out for his balance as he falls, down as he lands)
    const w=air+.5*land+.3*gather;if(w>.01&&d>.3)for(const a of r.arms)if(a===r.arms[1]||r.hold3==='none'){const s=r.tools.q.copy(a.upper.quaternion),e=Motion3D.kit.q.copy(a.elbow.quaternion);r.reach(a,.3+.5*air,.2+.75*air,.5);a.upper.quaternion.slerp(s,1-Math.min(1,w));a.elbow.quaternion.slerp(e,1-Math.min(1,w))}
  }
}
