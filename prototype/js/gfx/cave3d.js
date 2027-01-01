'use strict';
/* ---------- a cave's, a cellar's and a hideout's things as models (the owner, 2027-01-01: "Make sure anything in mini map or worlds
   gameplay dont use 2d sprites"): stalagmites and loose stones, bones, crates, the palisade's stakes, tents and bedrolls, a fire's
   stones, the plunder by the chest. battle/interior.js InteriorArt stand says what stands where (its `m`: {k: which, v: its own 0 to 1, w: a tent's half
   width, a: the way a tent's door looks, rad from the field's south}); scenes3d.js Field3D base builds each once, into the field's
   one batch of props. In shades by turns, never one colour; a man stands 16 beside them. Drawing only, never a die ---------- */
const CAVE3D={tents:[[0x7a6a4a,0x8b7b56,0x6b5c40,0x94845e],[0x6a4a3a,0x7d5a47,0x5c4032,0x876350]],dark:0x15100b,sack:[0x8a6a3a,0x9a7846,0x7a5c32,0xa88454],coin:[0xc8a24a,0xe8c860,0xa87f34,0xd8b454],
  stake:[0x8a5a32,0x75492a,0x9a683c,0x68401f],cut:[0xc49a66,0xb0854f],rope:[0xa8946a,0x8c7a54],bone:[0xd8d0bc,0xc4bba4,0xe4ddcc],beds:[[0x6a5a7a,0x5a4c68,0x76668a],[0x7a4a3a,0x693e30,0x8a5846]],pillow:[0xb8a888,0xa39373]};
class Cave3D{
  static add(b,o){const f=Cave3D[o.k];if(f)f.call(Cave3D,Cave3D.at(b,o),o)}
  // (a piece's own frame: p(u, v, h) a point of the field, v toward where it looks; ring: n corners round (u, v) at h; box: as Hall3D's)
  static at(b,o){const up=o.up||0,c=Math.cos(o.a||0),s=Math.sin(o.a||0),p=(u,v,h)=>[o.x+u*c-v*s,up+h,o.y+u*s+v*c];
    const ring=(n,r,h,u=0,v=0,rough=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*2*Math.PI/n,q=r*(1+rough*(hs(i,n,(o.v*997|0)+3)-.5));return p(u+Math.cos(a)*q,v+Math.sin(a)*q,h)});
    const box=(u0,u1,v0,v1,h0,h1,cols,top=cols[0])=>{const R=h=>[p(u0,v0,h),p(u1,v0,h),p(u1,v1,h),p(u0,v1,h)];b.belt(R(h0),R(h1),cols);b.face(top,R(h1))};
    return{b,p,ring,box}}
  static rock(f){return INTERIOR.cave.look.rock.map(c=>{const m=k=>Math.min(255,Math.round(c[k]*f));return m(0)<<16|m(1)<<8|m(2)})}
  // (a stack of rings, its sides in cols by turns, its top closed in cap)
  static stack(b,R,cols,cap){for(let i=1;i<R.length;i++)b.belt(R[i-1],R[i],cols.map((_,k)=>cols[(k+i)%cols.length]));b.face(cap,R[R.length-1])}
  static spike({b,ring},o){const C=Cave3D.rock(1.25),h=8+o.v*14,d=o.v*2.4-.5;Cave3D.stack(b,[[3.6,0,0],[2.6,.22,.1],[1.9,.5,.45],[1,.8,.8],[.25,1,1]].map(([r,t,k])=>ring(7,r,h*t,d*k,-d*.6*k,.45)),[C[2],C[3],C[2],C[1]],C[4]);
    Cave3D.stack(b,[[1.7,0],[1,1.9],[.2,3.6]].map(([r,z])=>ring(6,r,z,3.2,1.6,.4)),[C[3],C[2]],C[3])}// (a young one at its foot)
  static stone({b,ring},o){const C=Cave3D.rock(1.15),k=.8+o.v*.5;Cave3D.stack(b,[[3.6,0],[3.9,1.1],[2.5,2.5]].map(([r,z])=>ring(7,r*k,z*k,0,0,.5)),[C[2],C[1],C[3]],C[3]);Cave3D.stack(b,[[1.5,0],[1.1,1.1]].map(([r,z])=>ring(5,r,z,4.2,2,.5)),[C[1],C[2]],C[3])}
  static crate({b,box},o){const W=HALL_WOOD,low=o.v>=.66,w=low?5:4.2,d=low?3.6:4,H=low?5.4:8,n=4,t=2*w/n;
    for(let k=0;k<n;k++)box(-w+k*t,-w+(k+1)*t,-d,d,.3,H-.3,[W.top[k],W.leg[k%3]],W.top[(k+2)%4]);
    for(const z of [[0,1.3],[H-1.3,H]])for(const s of [-1,1]){box(-w-.4,w+.4,s*d-.45,s*d+.45,z[0],z[1],W.leg);box(s*w-.45,s*w+.45,-d,d,z[0],z[1],W.leg)}
    for(const s of [-1,1])for(const q of [-1,1])box(s*w-.55,s*w+.55,q*d-.55,q*d+.55,0,H+.15,W.dark)}
  // (one of the palisade's: a pole dug in, leaning its own way, cut to a point, the rope of the rail round it)
  static stake({b,ring},o){const S=CAVE3D,h=13.5+o.v*3.5,n=6,l=(o.v-.5)*1.6,r=1.45+o.v*.3;Cave3D.stack(b,[[r*1.1,0],[r,h*.5],[r*.95,h-3.4]].map(([q,z])=>ring(n,q,z,l*z/h,0,.2)),S.stake,S.cut[0]);
    b.belt(ring(n,r*.95,h-3.4,l*.8,0,.2),ring(n,.15,h,l,0),S.cut);for(const z of [4.2,9.4])b.belt(ring(n,r*1.18,z,l*z/h,0),ring(n,r*1.18,z+1,l*z/h,0),S.rope)}
  // (a ridge tent: its cloth in strips that sag between the poles, its back closed, its front open on the dark between two tied flaps)
  static tent({b,p,box},o){const T=CAVE3D.tents[o.v<.5?0:1],w=o.w,d=w*1.05,H=w*1.4,n=5,m=4,W=HALL_WOOD,side=(s,t,v)=>{const g=Math.sin(Math.PI*t)*w*.1+Math.sin(Math.PI*(v+d)/(2*d))*(1-t)*w*.05;return p(s*(w*t-g*.6),v,H*(1-t)-g-Math.sin(Math.PI*(v+d)/(2*d))*(1-t)*w*.07)};
    for(const s of [-1,1])for(let i=0;i<n;i++)for(let k=0;k<m;k++){const v0=-d+2*d*i/n,v1=v0+2*d/n,a=k/m,c=(k+1)/m;b.face(T[(i+(k>1?2:0)+(s>0?1:0))%4],[side(s,a,v0),side(s,a,v1),side(s,c,v1),side(s,c,v0)])}
    for(let k=0;k<m;k++){const a=k/m,c=(k+1)/m;b.face(T[k%2?2:0],[side(-1,a,-d),side(1,a,-d),side(1,c,-d),side(-1,c,-d)])}// (its back)
    b.face(CAVE3D.dark,[p(0,d*.55,H*.8),p(w*.72,d*.55,.1),p(-w*.72,d*.55,.1)]);b.face(0x2a2117,[p(-w*.72,d*.55,.15),p(w*.72,d*.55,.15),p(w*.8,d,.15),p(-w*.8,d,.15)]);// (the dark within, its trodden floor)
    for(const s of [-1,1]){b.face(T[s>0?3:1],[p(0,d,H-.3),p(s*w*.36,d+.8,H*.3),p(s*w*.5,d+.5,.1),p(s*w,d,.1)]);b.face(T[2],[p(s*w*.36,d+.8,H*.3),p(s*w*.47,d+1,H*.27),p(s*w*.5,d+.5,.1)]);// (a flap tied back)
      const q=s*d;box(-.55,.55,q-.55,q+.55,0,H+2.4,W.leg);for(const u of [-1,1]){box(u*(w+1.2)-.35,u*(w+1.2)+.35,q*.8-.35,q*.8+.35,0,1.8,W.dark);b.face(CAVE3D.rope[0],[side(u,.78,q*.8),p(u*(w+1.2),q*.8,1.5),p(u*(w+1.2),q*.8+.35,1.5)])}}
    box(-.45,.45,-d-1,d+1.2,H-.2,H+.7,W.leg)}
  // (a bedroll laid out, its blanket rounded over, a pillow at its far end)
  static bed({b,p},o){const C=CAVE3D.beds[o.v<.5?0:1],arch=(w,h,v)=>[[-1,0],[-.85,.7],[-.35,1],[.35,1],[.85,.7],[1,0]].map(([u,z])=>p(u*w,v,.1+z*h)),roll=(w,h,V,cols)=>{const R=V.map((v,i)=>arch(w*(1-.06*(i%2)),h*(i&&i<V.length-1?1:.72),v));for(let i=1;i<R.length;i++)for(let k=1;k<6;k++)b.face(cols[i%cols.length],[R[i-1][k-1],R[i-1][k],R[i][k],R[i][k-1]]);b.face(cols[1],R[0]);b.face(cols[0],R[R.length-1])};
    roll(2.9,1.5,[-3.6,-1.2,1.4,3.6,6.4],C);roll(2.3,1.9,[-6.4,-5.2,-3.7],CAVE3D.pillow)}
  // (a round thing lying, turned t: its middle h up, prof [along, radius] from end to end)
  static lying({b,p},t,h,prof,cols){const c=Math.cos(t),s=Math.sin(t),R=prof.map(([u,r])=>Array.from({length:6},(_,i)=>{const a=(i+.5)*Math.PI/3,v=Math.cos(a)*r;return p(u*c-v*s,u*s+v*c,h+Math.sin(a)*r)}));Cave3D.stack(b,R,cols,cols[1]);b.face(cols[1],R[0])}
  // (a camp fire's: rough field stones round its ash, two charred logs across each other; its flame is the field's own, scenes3d.js)
  static hearth(f,o){const {b,p,ring}=f,W=HALL_WOOD,n=9;b.face(W.ash,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return p(Math.cos(a)*7,Math.sin(a)*5.6,.2)}));
    for(let i=0;i<n;i++){const a=(i+.3*hs(i,1,7))/n*2*Math.PI,k=.8+.5*hs(i,2,7),u=Math.cos(a)*8,v=Math.sin(a)*6.6,C=[0,1,2,3].map(j=>W.stone[(i+j)%4]);Cave3D.stack(b,[[1.9,0],[2.1,1],[1.2,2.2]].map(([r,z])=>ring(6,r*k,z*k,u,v,.45)),C,C[1])}
    Cave3D.lying(f,.35,1,[[-4.6,.85],[0,1],[4.4,.8]],[0x3a2416,0x2a1a10,0x4a2e1a]);Cave3D.lying(f,-1.1,2.1,[[-4.2,.75],[0,.9],[4,.7]],[0x33200f,0x241509,0x402812])}
  static bone(f,o){Cave3D.lying(f,o.v*12.6,1,[[-4.4,.35],[-4,1],[-3.1,.9],[-2.3,.5],[2.3,.5],[3.1,.9],[4,1],[4.4,.35]],CAVE3D.bone)}
  static skull({b,p,ring},o){const C=CAVE3D.bone;Cave3D.stack(b,[[1.3,0],[1.7,.9],[2.3,1.9],[2.2,3.2],[1.2,4.1]].map(([r,z])=>ring(8,r,z)),C,C[2]);
    for(const u of [-.9,.9])b.face(CAVE3D.dark,[p(u-.5,2.2,1.9),p(u+.5,2.2,1.9),p(u+.45,2.15,2.9),p(u-.45,2.15,2.9)]);b.face(CAVE3D.dark,[p(-.8,1.75,.5),p(.8,1.75,.5),p(.7,1.95,.9),p(-.7,1.95,.9)])}
  static gold({b,ring}){const C=CAVE3D.coin;Cave3D.stack(b,[[3.4,0],[2.7,1],[1.5,2.1],[.4,2.8]].map(([r,z],i)=>ring(9,r,z,(i%2)*.3,0,.3)),C,C[1]);for(const [u,v] of [[4,1],[-3.8,1.8],[2.6,3.1],[-1.4,3.6]])Cave3D.stack(b,[ring(6,.9,0,u,v),ring(6,.9,.5,u,v)],[C[2],C[0]],C[1])}
  static sacks({b,ring}){const C=CAVE3D.sack;for(const [u,v,k] of [[0,0,1],[-6,1,.78],[-2.6,3.6,.66]]){Cave3D.stack(b,[[2.6,0],[3.5,1.6],[3.3,4],[1.9,6],[.8,6.7],[1.5,7.8]].map(([r,z])=>ring(8,r*k,z*k,u,v,.16)),C,C[2]);b.belt(ring(8,k,6.3*k,u,v),ring(8,k,7*k,u,v),CAVE3D.rope)}}
}
