'use strict';
/* A mill's moving parts in the 3D view (the owner, 2026-12-26: "Yes, mill and windmill"; before, a windmill stood a bare tower and a
   watermill had no wheel: the picture's model leaves a rotor out but for its ghost, a disc in its plane (engine/model.js), the 2D map
   turning its picture over the building's (gfx/structures.js drawRotors), which the 3D view does not draw). Here each is a mesh of
   its own on its building's (buildings3d.js modelMesh), at its hub, turned about its axle as the 2D one is (PX.ROTORS.spin turns a
   second, from the clock and the building's seed), in its plan's materials (its ghost's sm: kind, mats): a windmill's sails four
   stocks through a boss, each a lattice of laths with its cloth, leaning back off the wind; a watermill's wheel two rims on spokes,
   floats between them, an axle into the mill. It lays no shadow (the sun's is kept between frames: view3d.js; it would stand still).
   ROTORS3D, shares of a rotor's radius: sails: from, wide (where a sail's cloth begins along its stock, how far it stands off it),
   lean (back, a px of its width), stock, lath, boss (their thickness, the boss's radius; never under min px), bars (laths across);
   wheel: sides (round its rim), out (its rims' radius; its floats stand to the full one), tire, spoke, axle (their thickness), cheek
   (a rim's share of the wheel's width), floats (how many), shaft (px its axle runs into the mill), low, dip (one whose foot is
   within low of the ground stands in the race: dip under it) */
const ROTORS3D={
  sails:{from:.3,wide:.36,lean:.22,stock:.07,lath:.035,boss:.1,bars:[.3,.45,.6,.75,.9,1],min:{stock:1.1,lath:.6,boss:1.4}},
  wheel:{sides:16,out:.9,tire:.17,spoke:.1,axle:.15,cheek:.3,floats:8,shaft:3,low:.4,dip:.12,min:{tire:.9,spoke:.7,axle:.8,cheek:.5}}
};
class Rotor3D extends Round3D{
  // (m: the model; F: its faces, the ghosts with them; h: a model height's as it stands. Its rotors, each {kind, faces: about its hub,
  //  hub: where that is in the model as its faces are laid, axle: its axle's way out of the building, on the plan})
  static parts(m,F,h){
    const by=new Map();for(const f of F)if(f.ghost&&f.sm&&f.sm.k==='rotor'&&f.P&&f.P.length>2){let g=by.get(f.sm);if(!g)by.set(f.sm,g=[]);g.push(f)}
    if(!by.size)return[];
    // (the building's middle, its walls': what an axle points away from)
    const W=F.filter(f=>!f.ghost&&f.cls==='wall'&&f.P&&f.P.length>2).flatMap(f=>f.P.map(Round3D.flat)),mid=[0,1].map(i=>W.reduce((s,p)=>s+p[i],0)/(W.length||1));
    return[...by].map(([sm,g])=>{
      const b=Round3D.box(g),[A,r,t]=b.a>=b.b?[b.B,b.a,b.b]:[b.A,b.b,b.a],s=(mid[0]-b.x)*A[0]+(mid[1]-b.y)*A[1]>0?-1:1,v=[A[0]*s,A[1]*s],u=[v[1],-v[0]],K=ROTORS3D[sm.kind],R=new Rotor3D(m,[]);
      // (a point of it: p to the right seen from its front, q out along its axle, w up, from its hub)
      R.out=[];R.point=(p,q,w)=>[u[0]*p+v[0]*q,u[1]*p+v[1]*q,w];R[sm.kind](r,t,sm.mats||{});
      return{kind:sm.kind,faces:R.out,hub:Round3D.lay([b.x,b.y,K.dip&&b.z0<=r*K.low?r*(1-K.dip):h((b.z0+b.z1)/2)]),axle:v}})
  }
  // (n points round the axle at radius R, q along it)
  static ring(n,R,q,a0=0){return Array.from({length:n},(_,i)=>{const a=a0+i/n*2*Math.PI;return[R*Math.cos(a),q,R*Math.sin(a)]})}
  // (a drum about the axle from q0 to q1, its ends closed)
  drum(n,R,q0,q1,mat,sh=0){const a=Rotor3D.ring(n,R,q0,Math.PI/n),b=Rotor3D.ring(n,R,q1,Math.PI/n);for(let i=0;i<n;i++){const j=(i+1)%n;this.face([a[i],a[j],b[j],b[i]],mat,sh)}this.face(a,mat,sh);this.face(b,mat,sh)}
  // A windmill's sails, radius r: as the 2D rotor's (engine/buildmodels.js PX.rotorFrame), at 45 degrees unturned.
  sails(r,t,M){
    const K=ROTORS3D.sails,w=Math.max(K.min.stock,r*K.stock),l=Math.max(K.min.lath,r*K.lath),t0=r*K.from,s1=r*K.wide,spar=M.spar||'timber',lath=M.lath||'plank',cloth=M.cloth||'canvas';
    for(let k=0;k<4;k++){
      // (a point of this sail: a out along its stock, b off it the way it turns, d out of its plane; its cloth leans back as it goes)
      const th=Math.PI/4+k*Math.PI/2,c=Math.cos(th),s=Math.sin(th),at=(a,b,d=0)=>[a*c-b*s,d-b*K.lean,a*s+b*c];
      this.beam(at(0,0),at(r*1.04,0),w,spar);
      this.face([at(t0,w/2),at(r,w/2),at(r,s1),at(t0,s1)],cloth);
      for(const q of K.bars)this.beam(at(r*q,0,l*.6),at(r*q,s1,l*.6),l,lath);
      this.beam(at(t0,s1,l*.6),at(r,s1,l*.6),l,lath)
    }
    this.drum(8,Math.max(K.min.boss,r*K.boss),-w/2,w,spar,1)
  }
  // A watermill's wheel, radius r, t half its width.
  wheel(r,t,M){
    const K=ROTORS3D.wheel,n=K.sides,R=r*K.out,w=Math.max(K.min.tire,r*K.tire),e=Math.max(K.min.cheek,t*K.cheek),sp=Math.min(e*1.5,Math.max(K.min.spoke,r*K.spoke)),rim=M.rim||'plank',spoke=M.spoke||'timber';
    for(const [q0,q1] of [[-t,e-t],[t-e,t]]){
      const o0=Rotor3D.ring(n,R,q0),o1=Rotor3D.ring(n,R,q1),i0=Rotor3D.ring(n,R-w,q0),i1=Rotor3D.ring(n,R-w,q1),qm=(q0+q1)/2;
      for(let i=0;i<n;i++){const j=(i+1)%n;
        this.face([o0[i],o0[j],o1[j],o1[i]],rim);this.face([i1[i],i1[j],i0[j],i0[i]],rim,1);
        this.face([i1[i],o1[i],o1[j],i1[j]],rim,i%2);this.face([i0[i],i0[j],o0[j],o0[i]],rim,i%2)}
      for(let i=0;i<2;i++){const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a)*(R-w/2),s=Math.sin(a)*(R-w/2);this.beam([-c,qm,-s],[c,qm,s],sp,spoke)}
    }
    for(let i=0;i<K.floats;i++){const a=(i+.5)/K.floats*2*Math.PI,c=Math.cos(a),s=Math.sin(a),ri=R-w*.7;this.face([[ri*c,-t,ri*s],[r*c,-t,r*s],[r*c,t,r*s],[ri*c,t,ri*s]],rim,i%2)}
    this.drum(8,Math.max(K.min.axle,r*K.axle),-t-K.shaft,t+e,M.hub||'iron')
  }
  // (rotor R (parts) as mesh o stood on its building's mesh b, turning: at: a laid point's place in b; seed: its building's)
  static stand(b,o,R,at,seed){
    const axis=new THREE.Vector3(R.axle[0],0,R.axle[1]),w=PX.ROTORS.spin[R.kind]*2*Math.PI;
    o.position.set(...at(R.hub,{tall:true}));o.castShadow=false;
    o.onBeforeRender=()=>{o.quaternion.setFromAxisAngle(axis,(seed||0)+performance.now()/1000*w)};
    b.add(o);(b.userData.rotors||(b.userData.rotors=[])).push(o)
  }
}
