'use strict';
/* The yard things and ornaments of a building's model, laid in 3D as what they stand for (the owner, 2026-12-23: "Is there any blocky
   look in buildings?", "Fix all of them"). The picture's model makes them of small upright boxes: a horn two cubes, a lamp a cube
   on a post, a stack of logs one striped box. A part that is one of them says so (sm: {k}, engine/buildmodels.js cut, engine/model.js
   PROP); all the boxes that share an sm are one thing, and its maker here (k + 'Of') lays it in the room they took up. The model
   itself, its 2D pictures and its footing are as they were. Shares are of the thing's own size */
const YARD3D={
  sides:{horn:6,barrel:10,log:7,post:6,needle:5,rib:5,crystal:6},
  // a barrel: its staves' width at its ends beside its middle; its hoops' feet and tops (shares of its height), how far they stand out
  barrel:{end:.82,hoops:[[.08,.17],[.27,.34],[.66,.73],[.83,.92]],out:1.05,staves:[0,.25,.5,.75,1]},
  // a sack (2026-12-28): its rings foot to neck, [share of its height, half width by its round's], then its mouth over the tie; its
  // sides, how high it stands and how wide by its round's, how far it slumps to a side (a share of its half width), its tie's ring
  sack:{mat:'burlap',n:9,tall:1.45,wide:1.06,slump:.2,rings:[[0,.72],[.1,.98],[.34,1.06],[.58,.9],[.74,.58],[.82,.27]],mouth:[[.82,.27],[.91,.44],[1,.5]],tie:[[.79,.32],[.85,.32]]},
  // a horn: its thickness by its length, how far it bows out, how much longer than its steps
  horn:{thick:.15,bow:.75,long:1.3},
  // the elves' (2026-12-24): a needle's height and width by its box's; a portal's ribs, by its box's px, how high their point, in how
  // many lengths; a crystal's stem, width and height
  needle:{tall:2.4,w:.62},portal:{thick:.8,rise:1.1,n:5},crystal:{post:.5,w:1,tall:1.7},
  // a woodpile: rows in a stack this high for its width or higher, else one; its logs' ends in and out
  logs:{rows:3,stack:.6,jut:.06},
  skull:1.1,                    // a skull's size by its steps' half width
  anchor:{shank:.05,arm:.055},  // an anchor's thickness by its height
  // a tent's guy rope (2026-12-25; lengths in map px): its half width, its sides, how much it sags (a share of its length), how far
  // out its peg stands at least (a share of the eave's height); its peg: height, half widths foot and head, how far it leans from
  // the tent, how high on it the rope is tied (a share)
  guy:{r:.09,sides:5,sag:.035,out:.6,peg:{h:.9,r:[.16,.1],lean:.3,tie:.7}},
  // any other rope drawn as a rod of blocks (a hoist's, a lantern's, a line between posts): no wider than thin px to count, its half
  // width, its sides; one that lies sags by this share of its length
  cord:{thin:1.6,r:.11,sides:5,sag:.05},
  // a lamp: its post's half width by its box's; its lantern's foot, cage and hood by its box's half width and height (rings of
  // [height, half width]); what its lit cage may be made of
  lamp:{post:.7,cage:[[0,.5],[.14,.92],[.68,.92]],hood:[[.68,1.2],[1.02,.55],[1.3,.07]],lit:['glass','crystal','moon','ice']}
};
class Yard3D extends Round3D{
  // (a face seen from above, painted as a top is: a log's sawn end, a steel face)
  top(points,mat,sh){this.face(points,mat,sh);this.out.at(-1).cls='top'}
  // (rings round an upright line, foot to top, each [z, half width, half depth, x, y]: a wall between each two, a lid at the top)
  loft(rings,mat,n,{sh=0,lid=mat,turn=0,at=[0,0]}={}){
    const R=rings.map(([z,a,b=a,x=0,y=0])=>Array.from({length:n},(_,i)=>{const t=(i+turn)/n*2*Math.PI;return[at[0]+x+a*Math.cos(t),at[1]+y+b*Math.sin(t),z]}));
    for(let k=0;k+1<R.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n;this.face([R[k][i],R[k][j],R[k+1][j],R[k+1][i]],mat,sh)}
    if(lid)this.top(R.at(-1),lid,sh)
  }
  // (a tube along points, r its half width at each; its last end closed)
  tube(points,r,mat,n=YARD3D.sides.horn,sh=0,end=mat){
    const V=points.map(p=>new THREE.Vector3(...p)),R=V.map((p,i)=>{
      const d=V[Math.min(V.length-1,i+1)].clone().sub(V[Math.max(0,i-1)]).normalize(),u=(Math.abs(d.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0)).cross(d).normalize(),v=d.clone().cross(u);
      return Array.from({length:n},(_,k)=>{const a=k/n*2*Math.PI;return p.clone().addScaledVector(u,Math.cos(a)*r[i]).addScaledVector(v,Math.sin(a)*r[i]).toArray()})});
    for(let i=0;i+1<R.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n;this.face([R[i][k],R[i][j],R[i+1][j],R[i+1][k]],mat,sh)}
    if(end){this.top(R[0],end,sh);this.top(R.at(-1),end,sh)}
  }
  // (a group's boxes one by one, the lowest first)
  static parts(g){const by=new Map();for(const f of g){let l=by.get(f.part);if(!l)by.set(f.part,l=[]);l.push(f)}
    return[...by.values()].map(l=>({...Round3D.box(l),mat:l[0].mat,part:l[0].part})).sort((a,b)=>a.z0-b.z0||a.z1-b.z1)}
  // (from here on x along the thing's width, y out of its front, z up from its foot; its height)
  stand(b){const z=this.h(b.z0);this.point=(x,y,w)=>[b.x+b.A[0]*x-b.B[0]*y,b.y+b.A[1]*x-b.B[1]*y,z+w];return this.h(b.z1)-z}
  // (where a point of the plan is along the thing's width)
  static along=(b,p)=>(p.x-b.x)*b.A[0]+(p.y-b.y)*b.A[1];
  // A horn from p, l long, leaning to side s, bowed out and up to a point.
  horn(p,l,s,mat,q=0){
    const K=YARD3D.horn,at=t=>{const o=s*l*(K.bow*(1-(1-t)**2)*.62);return[p[0]+o,p[1]+q*l*t*t,p[2]+l*(t*.45+t*t*.45)]},T=[0,.25,.5,.75,1];
    this.tube(T.map(at),T.map(t=>Math.max(.12,l*K.thick*(1-t*.92))),mat)
  }
  hornOf(g){
    const L=Yard3D.parts(g),b=Round3D.box(g),H=this.stand(b),a=Yard3D.along(b,L[0]),s=L.length>1?Math.sign(Yard3D.along(b,L.at(-1))-a)||1:1;
    this.horn([a,0,0],H*YARD3D.horn.long,s,g[0].mat)
  }
  // Two poles crossed over a gable's peak, a horn on each.
  crossedOf(g){
    const b=Round3D.box(g),H=this.stand(b),w=b.a,t=b.b*.8,wood=g.find(f=>f.mat!=='bone')?.mat||'timber';
    for(const s of [-1,1]){const y=s*b.b*.45,foot=[-s*w*.55,y,-H*.25],top=[s*w*.62,y,H*.55];this.beam(foot,top,t,wood);this.horn(top,H*.8,s,'bone')}
  }
  // A skull with horns, facing out.
  skullOf(g){
    const b=Round3D.box(g),k=Math.max(b.a,b.b)*YARD3D.skull;this.stand(b);const mat=g[0].mat;
    this.loft([[0,.2,.17,0,.42],[.22,.3,.3,0,.36],[.62,.42,.42,0,.18],[1,.62,.55,0,0],[1.32,.56,.5,0,-.05],[1.55,.3,.28,0,-.08]].map(r=>r.map(v=>v*k)),mat,8);
    for(const s of [-1,1]){
      const e=(x,z)=>[s*x*k,(.62-(x-.2)*.45-(z-.8)*.16)*k,z*k];
      this.face([e(.16,.76),e(.46,.82),e(.44,1.08),e(.18,1.04)],'dark');
      this.tube([[.42,0,1.2],[.95,0,1.22],[1.38,.05,1.5],[1.5,.1,2.05]].map(([x,y,z])=>[s*x*k,y*k,z*k]),[.2,.19,.13,.04].map(r=>r*k),mat,5)}
    this.face([[-.08,.61,.3],[.08,.61,.3],[.05,.62,.5],[-.05,.62,.5]].map(p=>p.map(v=>v*k)),'dark')
  }
  poleOf(g){const b=Round3D.box(g),H=this.stand(b),r=Math.max(.6,Math.min(b.a,b.b)*.8);this.loft([[0,r*1.15],[H,r*.8]],g[0].mat,YARD3D.sides.post)}
  // A long bone lashed across a pole.
  boneOf(g){
    const b=Round3D.box(g),H=this.stand(b),L=Math.max(b.a,b.b),z=H/2,e=b.a>=b.b?x=>[x,0,z]:x=>[0,x,z],r=Math.min(b.a,b.b)*.5;
    this.tube([-1,-.86,-.7,.7,.86,1].map(x=>e(x*L)),[.7,1.25,.7,.7,1.25,.7].map(v=>v*r),g[0].mat,6)
  }
  // A roof's needle: a bulb, a slim gilded point far over it, a smaller bead on it.
  needleOf(g){
    const K=YARD3D.needle,b=Round3D.box(g),H=this.stand(b)*K.tall,w=Math.max(b.a,b.b)*K.w;
    this.loft([[-.12,.9],[.04,1],[.13,1.05],[.22,.5],[.34,.32],[.4,.6],[.46,.3],[1,.03]].map(([z,r])=>[z*H,r*w]),g[0].mat,YARD3D.sides.needle,{lid:null})
  }
  // A carved portal: two slim shafts, two ribs that meet over them in a point, a bud on it (w: its door's width, z: its shafts' share).
  portalOf(g,{w,z}){
    const K=YARD3D.portal,b=Round3D.box(g),H=this.stand(b),r=b.a*(w+1)/(w+2),q=b.b,t=b.a/(w+2)*K.thick,s=H*z/(z+Math.ceil(w/2)),rise=(H-s)*K.rise,c=(r*r+rise*rise)/(2*r),mat=g[0].mat,A=Math.asin(Math.min(1,rise/c));
    const a=rise>r?A:Math.PI-A;
    for(const e of [-1,1]){
      this.loft([[0,t*1.7],[H*.05,t*1.7],[H*.07,t],[s-t*1.2,t],[s-t*.4,t*1.6],[s+t*.3,t*1.6]],mat,YARD3D.sides.post,{at:[e*r,0]});
      this.tube(Array.from({length:K.n+1},(_,i)=>{const o=a*i/K.n;return[e*(r-c+c*Math.cos(o)),0,s+c*Math.sin(o)]}),Array(K.n+1).fill(t),mat,YARD3D.sides.rib,0,null)}
    this.loft([[-t,t*1.1],[t*.6,t*1.3],[t*1.4,t*.5],[t*4.5,t*.08]].map(([h,v])=>[s+rise+h,v]),'gold',YARD3D.sides.rib,{lid:null})
  }
  // A crystal held in gold on a slender stem of stone (the elves' lantern).
  crystalOf(g){
    const K=YARD3D.crystal,[p,l]=Yard3D.parts(g);if(!l){this.out.push(...g);return}
    const z=this.stand(p),r=Math.max(.5,p.a*K.post),w=l.a*K.w,h=(this.h(l.z1)-this.h(l.z0))*K.tall,n=YARD3D.sides.crystal;
    this.loft([[0,r*2.2],[z*.08,r*2],[z*.16,r],[z*.9,r*.7]],p.mat,n,{lid:null});
    this.loft([[z*.88,r*.8],[z*.97,w*.95],[z*1.03,w*.95]],'gold',n);
    this.loft([[z,w*.45],[z+h*.38,w],[z+h*.62,w*.85],[z+h,w*.05]],l.mat,n,{lid:null})
  }
  // An anchor: its ring, its stock across its shank, its two arms swept up to their flukes.
  anchorOf(g){
    const K=YARD3D.anchor,b=Round3D.box(g),H=this.stand(b),W=b.a,m=g[0].mat,s=H*K.shank,R=Math.min(W*.92,H*.42),c=H*.06+R;
    this.tube([[0,0,H*.04],[0,0,H*.86]],[s*1.15,s*.85],m,6);
    this.tube(Array.from({length:9},(_,i)=>{const a=i/8*2*Math.PI;return[H*.075*Math.sin(a),0,H*.93-H*.075*Math.cos(a)]}),Array(9).fill(s*.45),m,4,1,null);
    this.tube([[-W*.72,0,H*.74],[W*.72,0,H*.74]],[s*.8,s*.8],'timber',5);
    for(const e of [-1,1]){
      const at=a=>[e*R*Math.sin(a),0,c-R*Math.cos(a)],T=[0,.35,.7,1.05,1.35];
      this.tube(T.map(at),T.map(t=>H*K.arm*(1-t*.35)),m,5);
      // (its fluke: a flat blade across the arm's end, its point up and out)
      const [x,,z]=at(1.3),w=H*.085,d=[e*.45,.9];
      this.loft([[-.35,.15],[.1,1],[1.5,.08]].map(([q,v])=>[z+d[1]*q*w*1.5,s*.45,w*v,x+d[0]*q*w*.8,0]),m,4)
    }
  }
  // An anvil (its stump stays): its foot, its waist, its bright face, its horn out to one side.
  anvilOf(g){
    const [waist,block,horn]=Yard3D.parts(g);if(!horn){this.out.push(...g);return}
    const m=waist.mat,z=[waist.z0,block.z0,block.z1].map(this.h),dx=horn.x-block.x,dy=horn.y-block.y,l=Math.hypot(dx,dy)||1,e=[dx/l,dy/l],along=Math.abs(block.A[0]*e[0]+block.A[1]*e[1])>.7,
      a=along?block.a:block.b,b=along?block.b:block.a,c=along?horn.a:horn.b;
    this.point=(x,y,w)=>[block.x+e[0]*x-e[1]*y,block.y+e[1]*x+e[0]*y,z[0]+w];
    const H=z[1]-z[0],T=z[2]-z[0],k=Math.SQRT2,q={turn:.5,lid:null};
    this.loft([[-.02,.62*a,b],[H*.3,.56*a,.9*b],[H*.62,.34*a,.55*b],[H,.62*a,.85*b]].map(([w,x,y])=>[w,x*k,y*k]),m,4,q);
    this.loft([[H,.86*a,.86*b],[H+(T-H)*.35,a,b],[T,a,b]].map(([w,x,y])=>[w,x*k,y*k]),m,4,{turn:.5,lid:'steel'});
    const r=(T-H)*.46;this.tube([[a*.9,0,T-r],[a+c*.9,0,T-r*.85],[a+c*1.7,0,T-r*.6],[a+c*2.3,0,T-r*.25]],[r,r*.9,r*.55,r*.12],m,6)
  }
  // A stack of round logs, or one row of them.
  logsOf(g){
    const K=YARD3D.logs,b=Round3D.box(g),H=this.stand(b),long=b.a>=b.b,L=long?b.a:b.b,W=long?b.b:b.a,rows=H/(2*W)>=K.stack?K.rows:1,d=rows>1?Math.min(2*W/rows,H/(1+(rows-1)*.87)):H,mat=g[0].mat;
    for(let j=0;j<rows;j++){const n=rows>1?rows-j:Math.max(1,Math.floor(2*W/d+.2)),step=rows>1?d:2*W/n;
      for(let i=0;i<n;i++){const y=(i-(n-1)/2)*step,o=(hs(i,j,b.x|0)-.5)*2*K.jut*L,r=d/2*(.92+.12*hs(j,i,b.y|0)),z=d*(.5+j*.87),p=x=>long?[x,y,z]:[y,x,z];
        this.tube([p(-L+o),p(L+o)],[r,r],mat,YARD3D.sides.log,(i+j)%2,'logend')}}
  }
  // A barrel: bellied staves, iron hoops all the way round it.
  barrelOf(g){
    const K=YARD3D.barrel,n=YARD3D.sides.barrel,P=g.filter(f=>f.cls==='wall').flatMap(f=>f.P.map(Round3D.flat)),x=P.map(p=>p[0]),y=P.map(p=>p[1]),zs=P.map(p=>p[2]),mid=a=>(Math.min(...a)+Math.max(...a))/2,
      z=this.h(Math.min(...zs)),H=this.h(Math.max(...zs))-z,R=(Math.max(...x)-Math.min(...x))/2,at=[mid(x),mid(y)],r=f=>R*(K.end+(1-K.end)*Math.sin(Math.PI*f)),mat=g[0].mat;
    this.point=(a,b,w)=>[a,b,z+w];
    this.loft(K.staves.map(f=>[f*H,r(f)]),mat,n,{at});
    for(const [a,b] of K.hoops)this.loft([[a*H,r(a)*K.out],[b*H,r(b)*K.out]],'iron',n,{at,lid:null})
  }
  // Sacks (the owner, 2026-12-28: "What is this white barrel? I see a lot of them"; they were its round boxes, a drum of white linen
  // each): coarse brown cloth, full at the foot, slumped to a side, its neck tied with a rope and its mouth open over the tie.
  sackOf(g){
    const K=YARD3D.sack;
    Yard3D.parts(g).forEach((b,i)=>{
      const z=this.h(b.z0),R=Math.max(b.a,b.b)*K.wide,q=k=>hs(b.x|0,(b.y|0)+i*7,k),H=(this.h(b.z1)-z)*K.tall*(.92+.16*q(1)),a=q(2)*2*Math.PI,
        lay=(L,mat,o)=>this.loft(L.map(([f,r])=>{const s=f*f*K.slump*R;return[f*H,r*R,r*R*(.9+.1*q(3)),Math.cos(a)*s,Math.sin(a)*s]}),mat,K.n,{at:[b.x,b.y],turn:q(4),...o});
      this.point=(x,y,w)=>[x,y,z+w];
      lay(K.rings,K.mat,{lid:null});lay(K.mouth,K.mat,{lid:K.mat,sh:1});lay(K.tie,'rope',{lid:null})
    })
  }
  // A tray of coal, heaped.
  coalOf(g){
    const b=Round3D.box(g),H=this.stand(b),t=.22*H+.2,A=b.a,B=b.b,m=g[0].mat;
    for(const s of [-1,1]){this.box(s<0?-A:A-t,s<0?-A+t:A,-B,B,0,H,m);this.box(-A+t,A-t,s<0?-B:B-t,s<0?-B+t:B,0,H,m)}
    for(let i=0;i<9;i++){const u=i%3-1,v=(i/3|0)-1,h=k=>hs(i,k,31),r=Math.min(A,B)*(.36+.14*h(1)),top=H*(.75+.55*(1-Math.hypot(u,v)*.55))+r*.35;
      this.loft([[H*.2,r],[top*.75,r*1.05],[top,r*.5]],'iron',5,{sh:2,turn:h(2),at:[u*(A-t-r*1.05),v*(B-t-r*1.05)]})}
  }
  // A tent's guy rope (the owner, 2026-12-25: "Make sure sling or rope at tent is a sling not a blocky looking"): one thin rope from
  // the cloth's eave, s.z over the ground, down to the head of a peg driven in leaning from the tent. The picture's is three steps
  // of a stair and a block: its steps say where the cloth is and which way the rope runs.
  guyOf(g,s){
    const K=YARD3D.guy,P=Yard3D.parts(g),peg=P.find(p=>p.part.endsWith('p')),top=P.at(-1);if(!peg||top===peg)return;
    const d=[top.x-peg.x,top.y-peg.y],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],L=l+Math.max(top.a,top.b),z=this.h(peg.z0),H=this.h(peg.z0+s.z)-z;
    const k=this.k,r=K.r*k,E=[peg.x+u[0]*L,peg.y+u[1]*L],out=Math.max(L,H*K.out),G=K.peg,h=G.h*k,lean=G.lean*k,tie=[out+lean*G.tie,0,h*G.tie],n=Math.hypot(tie[0],H-tie[2]);
    this.point=(x,y,w)=>[E[0]-u[0]*x-u[1]*y,E[1]-u[1]*x+u[0]*y,z+w];
    this.tube([[0,0,H],[tie[0]/2,0,(H+tie[2])/2-n*K.sag],tie],[r,r,r],'rope',K.sides,0,null);
    this.tube([[out,0,-.1*k],[out+lean,0,h]],G.r.map(v=>v*k),peg.mat,K.sides)
  }
  // A lamp (2026-12-25: it was a cube on a stick): a round post where it stands on one, and its lantern, a lit cage under a hood drawn
  // to a point. The lantern's box is of two materials, its sides' and its top's: the lit one is the cage, the other the hood.
  lampOf(g){
    const K=YARD3D.lamp,L=Yard3D.parts(g),lamp=L.at(-1),post=L.length>1?L[0]:null,n=YARD3D.sides.post,top=g.find(f=>f.part===lamp.part&&f.mat!==lamp.mat)?.mat||lamp.mat;
    const [cage,hood]=K.lit.includes(top)?[top,lamp.mat]:[lamp.mat,top];
    if(post){const H=this.stand(post),r=Math.max(post.a,post.b)*K.post;this.loft([[0,r*1.35],[H*.07,r],[H,r*.85]],post.mat,n,{lid:null})}
    const H=this.stand(lamp),w=Math.max(lamp.a,lamp.b),ring=([z,r])=>[z*H,r*w];
    this.loft(K.cage.map(ring),cage,n,{lid:null});this.loft(K.hood.map(ring),hood,n,{lid:null})
  }
  // A rope that is a thin rod of blocks, hung or stretched (the owner, 2026-12-25: "Can you audit the structures and remove blocky looking
  // things?"): one round rope down its length. A coil, a band round a post or a ladder's ropes are not rods: left as they are.
  cordOf(g){
    const K=YARD3D.cord,b=Round3D.box(g),H=this.stand(b),w=[b.a*2,b.b*2,H],l=w.indexOf(Math.max(...w));
    if(w.filter((v,i)=>i!==l).some(v=>v>K.thin*this.k)){this.out.push(...g);return}
    const L=w[l]/2,P=l===2?[[0,0,0],[0,0,H]]:[-1,0,1].map(t=>{const p=[0,0,H/2-(t?0:L*2*K.sag)];p[l]=t*L;return p});
    this.tube(P,P.map(()=>K.r*this.k),'rope',K.sides)
  }
  // The head of a ridge's end post: a horn where it is bone, else a turned knob.
  finialOf(g,s){
    const b=Round3D.box(g),H=this.stand(b),m=g[0].mat,D=PX.MODEL_CAMERA.depth,o=[s.out[0],s.out[1]/D],x=o[0]*b.A[0]+o[1]*b.A[1],y=-(o[0]*b.B[0]+o[1]*b.B[1]),w=b.a;
    if(m==='bone'){const q=this.point;if(Math.abs(y)>Math.abs(x))this.point=(a,c,z)=>q(c,a*Math.sign(y),z);this.horn([0,0,-H*.2],H*1.7,Math.abs(y)>Math.abs(x)?1:Math.sign(x)||1,m);return}
    this.loft([[-H*.1,w*.7],[H*.25,w*.55],[H*.42,w*.95],[H*.68,w*.8],[H*1.15,w*.1]],m,6)
  }
}
