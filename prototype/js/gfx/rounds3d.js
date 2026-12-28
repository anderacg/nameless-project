'use strict';
/* Round and slanted things of a building's model, laid in 3D as what they stand for (the owner, 2026-12-23: "Fix some building that
   has a weird blocky looking for circle or arch e.g. wheels, windmill"). The picture's model is made of upright boxes, so its wheels
   and slanted beams are steps of small cubes, its barrel roofs six flat strips, its archways steps of paint. Here, last of a mesh's
   faces (buildings3d.js modelMesh): a wheel (engine/buildmodels.js wheel: its boxes' sm) a true rim, spokes and hub; a beam one
   straight timber; a barrel roof and its ends finer strips; an open arch or a gate painted on a flat wall cut and framed in stone.
   The model itself, its pictures and its footing are as they were */
const ROUNDS={
  rim:24,                       // a wheel's rim, sides
  tire:.24,spoke:.2,hub:.24,    // its rim's, spokes' and hub's share of its radius (never under a px, .8 and .9)
  vault:3,                      // strips a barrel roof's strip is laid as
  arch:14,                      // an arch's stones
  frame:.16,out:.7              // its stones' share of its width, how far they stand out of the wall (px)
};
class Round3D extends Site3D{
  // (faces: the model's as they are to be laid; h: a model height's as it stands (tallOf). What is made here stands at its true
  //  height already: f.tall. The boxes of one sm are one thing, made by k + 'Of': here, or gfx/yard3d.js Yard3D)
  static faces(m,faces,h){
    const sm=new Map(),vaults=new Map(),cords=new Map(),out=[];
    // (a part the model left no room for has faces of no points: passed on as they are; so is one with no maker here, a tree's crown
    //  in a picture taken of its building: buildings3d.js V.dress)
    for(const f of faces){
      if(f.sm&&f.P.length>2&&this.prototype[f.sm.k+'Of']){let g=sm.get(f.sm);if(!g)sm.set(f.sm,g=[]);g.push(f);continue}
      // (a rope's own part, unmarked: a hoist's, a lantern's, a line between two posts; Yard3D cordOf lays the thin ones round)
      if(f.mat==='rope'&&f.part&&f.P.length>2&&this.prototype.cordOf){const k=f.part+'/'+f.dw;let g=cords.get(k);if(!g)cords.set(k,g=[]);g.push(f);continue}
      if(f.cls==='roof'&&f.rf?.form==='vault'&&f.P.length===4){let g=vaults.get(f.part);if(!g)vaults.set(f.part,g=[]);g.push(f);continue}
      out.push(f)
    }
    const arched=f=>f.cls==='wall'&&!f.round&&!f.gable&&f.P.length===4&&f.dec?.some(d=>Round3D.arches.has(d.kind));
    if(!sm.size&&!vaults.size&&!cords.size&&!out.some(arched))return faces;
    const R=new this(m,[]);R.h=h;R.k=m.detail||1;R.out=[];// (k: the model's fineness, its px a map px: a rope's own width by it)
    for(const [s,g] of sm)R[s.k+'Of'](g,s);
    for(const g of cords.values())R.cordOf(g);
    for(const g of vaults.values())R.vault(g);
    for(const f of out)R.out.push(...(arched(f)?R.archways(f,out):f.gable&&f.P.length>5&&vaults.has(f.part)?[Round3D.gable(f)]:[f]));
    // (the tall ones first, so the sheet's rows waste little)
    return R.out.sort((a,b)=>(b.fh||0)-(a.fh||0))
  }
  static FINE={thin:7,area:160,den:2};
  static arches=new Set(['Arch','Gate']);
  static lay=([x,y,z])=>[x,y*PX.MODEL_CAMERA.depth,z];
  static flat=([x,y,z])=>[x,y/PX.MODEL_CAMERA.depth,z];
  // (a face at its true place and size, its texels a px each of its true length)
  face(points,mat,sh=0){
    const D=PX.MODEL_CAMERA.depth,P=points.map(p=>this.point(...p)),O=P[0],sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>{const s=Math.hypot(...a)||1;return a.map(v=>v/s)},
      cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const eu=unit(sub(P[1],O)),n=unit(cross(eu,sub(P[P.length>3?P.length-1:2],O))),ev=cross(n,eu),
      span=e=>{const s=P.map(p=>dot(sub(p,O),e));return Math.max(...s)-Math.min(...s)},back=e=>[e[0],e[1]/D,e[2]];
    // (a small part has finer texels, its grain in them (den; gfx/build3d.js grain): at the model's own a lintel is one flat colour)
    const fw=span(eu),fh=span(ev),K=Round3D.FINE;
    this.out.push({P:P.map(Round3D.lay),O:Round3D.lay(O),eu:back(eu),ev:back(ev),n,tn:n,su:1,cls:'wall',mat,sh,sd:7,fw,fh,den:Math.min(fw,fh)<=K.thin&&fw*fh<=K.area?K.den:1,fine:true,tall:true,dec:[]})
  }
  point(x,y,z){return[x,y,z]}
  // (a group's boxes: its plan's two ways and its middle, half its size along each, its foot and top)
  static box(g){
    // (a side the model left out (hidden against its wall) is square to the other; both out: the model's own two ways)
    const way=s=>{const f=g.find(f=>f.name?.endsWith(s));if(!f)return null;const [a,b]=f.P.map(Round3D.flat),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},
      S=way('.S'),E=way('.E'),A=S||(E?[E[1],-E[0]]:[1,0]),B=E||[-A[1],A[0]],P=g.flatMap(f=>f.P.map(Round3D.flat)),r=e=>{const s=P.map(p=>p[0]*e[0]+p[1]*e[1]);return[Math.min(...s),Math.max(...s)]},
      [a0,a1]=r(A),[b0,b1]=r(B),zs=P.map(p=>p[2]),am=(a0+a1)/2,bm=(b0+b1)/2;
    return{A,B,a:(a1-a0)/2,b:(b1-b0)/2,x:A[0]*am+B[0]*bm,y:A[1]*am+B[1]*bm,z0:Math.min(...zs),z1:Math.max(...zs)}
  }
  // A wheel: its tire, a felloe a side, four spokes through its hub (a grindstone: solid to its hub). One on the ground stands on it.
  wheelOf(g,{mat}){
    const K=ROUNDS,b=Round3D.box(g),[u,v,r,t]=b.a>=b.b?[b.A,b.B,b.a,b.b]:[b.B,b.A,b.b,b.a],n=K.rim,z=b.z0<=.6?this.h(Math.max(0,b.z0))+r:this.h((b.z0+b.z1)/2);
    this.point=(p,q,w)=>[b.x+u[0]*p+v[0]*q,b.y+u[1]*p+v[1]*q,z+w];
    const solid=mat==='stone',w=solid?r*(1-K.hub*.8):Math.max(1,r*K.tire),ring=(R,q)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[R*Math.cos(a),q,R*Math.sin(a)]}),
      o0=ring(r,-t),o1=ring(r,t),i0=ring(r-w,-t),i1=ring(r-w,t);
    for(let i=0;i<n;i++){const j=(i+1)%n,s=i%6||solid?0:1;
      this.face([o0[i],o0[j],o1[j],o1[i]],mat);this.face([i1[i],i1[j],i0[j],i0[i]],mat,1);
      this.face([i1[i],o1[i],o1[j],i1[j]],mat,s);this.face([i0[i],i0[j],o0[j],o0[i]],mat,s)}
    const s=Math.max(.8,r*K.spoke),e=r-w*.6;
    if(!solid)for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/4,c=Math.cos(a)*e,d=Math.sin(a)*e;this.beam([-c,0,-d],[c,0,d],Math.min(s,t*1.6),'timber')}
    const hr=Math.max(.9,r*K.hub),h=8,f=q=>Array.from({length:h},(_,i)=>{const a=(i+.5)/h*2*Math.PI;return[hr*Math.cos(a),q,hr*Math.sin(a)]}),h0=f(-t*1.25),h1=f(t*1.25);
    for(let i=0;i<h;i++){const j=(i+1)%h;this.face([h0[i],h0[j],h1[j],h1[i]],'iron')}this.face(h0,'iron');this.face(h1,'iron')
  }
  // A beam: from its first box's end to its last's, as thick as they are.
  beamOf(g,{mat}){
    const by=new Map();for(const f of g){const i=+f.part.slice(f.part.lastIndexOf('_')+1);if(!by.has(i))by.set(i,[]);by.get(i).push(f)}
    const L=[...by.keys()].sort((a,b)=>a-b).map(i=>Round3D.box(by.get(i))),p=L[0],q=L.at(-1),w=2*Math.min(p.a,p.b,q.a,q.b),t=w/2;
    const up=Math.sign(q.z0+q.z1-p.z0-p.z1),end=(b,s)=>this.h(s>0?b.z1:b.z0)-s*t;
    this.point=(x,y,z)=>[x,y,z];
    this.beam([p.x,p.y,up?end(p,-up):end(p,1)],[q.x,q.y,up?end(q,up):end(q,1)],w,mat)
  }
  // (the point half way round between p and q, neighbours on a half ellipse about c cut into n)
  static between(p,q,c,n,t){const D=Math.PI/n,a=Math.sin((1-t)*D)/Math.sin(D),b=Math.sin(t*D)/Math.sin(D);return p.map((v,i)=>c[i]+(v-c[i])*a+(q[i]-c[i])*b)}
  // A barrel roof's strips, each as K.vault of them round the same curve; its texels run on.
  vault(g){
    const lo=Math.min(...g.flatMap(f=>f.P.map(p=>p[2]))),n=g.length,k=ROUNDS.vault,mid=(i,j)=>{const P=g.flatMap(f=>[f.P[i],f.P[j]]).filter(p=>p[2]<lo+1e-6);return P.length===2?P[0].map((v,a)=>(v+P[1][a])/2):null},a=mid(0,3),b=mid(1,2);
    if(!a||!b){this.out.push(...g);return}
    for(const f of g){const [p,q,r,s]=f.P,at=t=>[Round3D.between(p,s,a,n,t),Round3D.between(q,r,b,n,t)];
      for(let i=0;i<k;i++){const [x,y]=at(i/k),[X,Y]=at((i+1)/k);this.out.push({...f,P:[x,y,Y,X]})}}
  }
  static gable(f){const P=f.P,n=P.length-1,k=ROUNDS.vault,c=P[0].map((v,i)=>(v+P[n][i])/2),Q=[];
    for(let i=0;i<n;i++)for(let j=0;j<k;j++)Q.push(this.between(P[i],P[i+1],c,n,j/k));Q.push(P[n]);return{...f,P:Q}}
  // (how high wall f is free at u along it, from z up: to the foot of what juts out over it there, a balcony)
  static clear(f,faces,O,e,n,u,r,z,top){
    const by=new Map();for(const g of faces)if(g.part!==f.part&&g.P){let l=by.get(g.part);if(!l)by.set(g.part,l=[]);l.push(...g.P)}
    for(const P of by.values()){let a=1/0,b=-1/0,c=-1/0,d=1/0,lo=1/0;
      for(const p of P){const [x,y,h]=Round3D.flat(p),s=(x-O[0])*e[0]+(y-O[1])*e[1],q=(x-O[0])*n[0]+(y-O[1])*n[1];a=Math.min(a,s);b=Math.max(b,s);d=Math.min(d,q);c=Math.max(c,q);lo=Math.min(lo,h)}
      if(a<u&&b>u&&c>.5&&d<1.5&&c<8&&lo>z+4&&lo<top)top=lo}
    return top}
  // The open arches and gates painted on wall f: each a dark opening under a round head, framed in stone, a gate's bars across it.
  archways(f,faces){
    const D=PX.MODEL_CAMERA.depth,K=ROUNDS,tu=[f.eu[0]/f.su,f.eu[1]/f.su/D],l=Math.hypot(...tu),e=[tu[0]/l,tu[1]/l],O=Round3D.flat(f.O),N=[f.out[0],f.out[1]/D],s=N[0]*e[1]-N[1]*e[0]>0?1:-1,n=[e[1]*s,-e[0]*s];
    for(const d of f.dec){if(!Round3D.arches.has(d.kind))continue;
      const u=(d.u0+d.w/2-(f.uo||0))*l,r=d.w*l/2,z0=O[2]+d.v0,z=this.h(z0),H=this.h(Round3D.clear(f,faces,O,e,n,u,r,z0,z0+d.h))-z,t=Math.max(1,d.w*l*K.frame),ri=r-t,rise=Math.min(r,H*.7),foot=H-rise;
      this.point=(x,q,w)=>[O[0]+e[0]*(u+x)+n[0]*q,O[1]+e[1]*(u+x)+n[1]*q,z+w];
      const arc=(R,V)=>Array.from({length:K.arch+1},(_,i)=>{const a=Math.PI*(1-i/K.arch);return[R*Math.cos(a),foot+V*Math.sin(a)]}),A=arc(ri,rise-t),B=arc(r,rise),o=K.out,p=([x,w],q)=>[x,q,w];
      this.face([[-ri,.12,0],[ri,.12,0],...A.slice().reverse().map(a=>p(a,.12))],'dark');
      for(let i=0;i<K.arch;i++){const c=i%2;this.face([p(A[i],o),p(A[i+1],o),p(B[i+1],o),p(B[i],o)],'stone',c);this.face([p(A[i],0),p(A[i+1],0),p(A[i+1],o),p(A[i],o)],'stone',2);this.face([p(B[i],o),p(B[i+1],o),p(B[i+1],0),p(B[i],0)],'stone')}
      for(const k of [-1,1])this.box(k<0?-r:ri,k<0?-ri:r,0,o,0,foot,'stone');
      if(d.kind==='Gate'){const at=x=>foot+(rise-t)*Math.sqrt(Math.max(0,1-x*x/ri/ri)),g=ri/2.5;
        for(let x=-2;x<=2;x++)this.box(x*g-.3,x*g+.3,.15,.45,0,at(Math.abs(x*g)+.3),'iron');
        for(let w=g;w<foot+rise*.6;w+=g){const x=w<foot?ri:ri*Math.sqrt(Math.max(0,1-((w-foot)/(rise-t))**2));this.box(-x,x,.15,.4,w-.3,w+.3,'iron')}}}
    return[{...f,dec:f.dec.filter(d=>!Round3D.arches.has(d.kind))}]
  }
}
