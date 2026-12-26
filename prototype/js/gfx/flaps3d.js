'use strict';
/* A tent's door in the 3D view (the owner, 2026-12-26: "Can you then recheck the tent entrances and etc? Currently it's a flat black
   color. Can we make some kind of real entrance and dark shadow inside tent?"). The model's door is a patch of dark paint on its
   cloth (engine/model.js's Flap), half a man high. Here, last of a model's faces (buildings3d.js modelMesh, after its cloth is hung):
   the cloth is cut open from the ground up to a stooping man's height, through its wall, its gable or its cone alike; the way in
   goes back into the tent, its sides and floor darker the deeper, its back black; the door's two flaps hang drawn back beside it.
   The model, its 2D pictures and its footing are as they were. Lengths in map px (a px of the model at its coarsest). Tunables: FLAP3D */
const FLAP3D={
  on:true,
  // the paint that is a door of cloth
  kinds:/^Flap$/,
  // the opening: its width and height at most, the share of its cloth's width and of the tent's height it may take (cone: of a
  // round tent's, a low hut's all point), the least of either; its shoulders' height (a share of its own): under cloth that leans
  // back (a gable, a cone), in an upright wall
  wide:4.5,tall:7.5,span:.5,room:.82,cone:.62,min:2,shoulder:{lean:.3,wall:.64},
  // under an awning (anything over the way in, this far before the cloth at most) it stops this far short of it; so it does under
  // the eave of a roof's slope that faces its way out (by this much of its normal): a slope is never cut (the owner, 2026-12-26, of
  // a marquee's doors slit up through its roof: "This is not realistic portion and entrance right?")
  lid:{reach:7,under:.5,out:.3},
  // the way in: how deep (the share of the tent's depth at most), how much nearer its back is at the door's head; the light on its
  // sides and on its floor, at the mouth and at the back; its floor's ground and how far over the land it lies; its back
  deep:4,most:.4,lean:.6,gloom:{side:[.55,.08],floor:[.85,.12]},floor:'soil',lift:.2,back:'dark',
  // a flap drawn back: how wide at its foot (a share of the door's width), how far out of the cloth, how many shades lighter
  flap:{wide:.5,out:.9,sh:1},
  // cloth this far before the door (a hem, a band round the tent's foot) is cut with it
  ahead:1
};
class Flap3D extends Round3D{
  static cloth=f=>Cloth3D.is(f)&&!f.tall&&!f.sm&&f.P.length>2&&!!f.n;
  static painted=f=>(f.dec||[]).some(d=>FLAP3D.kinds.test(d.kind));
  // (a roof's flat slope, not a cone's cloth)
  static slope=f=>f.cls==='roof'&&!(f.rf&&f.rf.form==='cone');
  // (faces: the model's, its cloth hung; h: a model height's as it stands)
  static faces(m,faces,h){
    if(!FLAP3D.on||!faces.some(Flap3D.painted))return faces;
    const F=new Flap3D(m,[]);F.h=h;F.k=m.detail||1;F.out=[];
    const doors=F.doors(faces),parts=new Set(doors.map(d=>d.part)),bare=f=>parts.has(f.part)&&Flap3D.painted(f)?{...f,dec:f.dec.filter(d=>!FLAP3D.kinds.test(d.kind))}:f;
    for(const f of faces){
      const cut=Flap3D.cloth(f)?doors.filter(d=>d.cuts(f)):[];let P=[f.P];
      for(const d of cut){const next=[];for(const p of P){const S=d.split(p);if(!S){next.push(p);continue}next.push(...S.keep);if(f.part===d.part)F.inside(f,S.gone,d)}P=next}
      if(P.length===1&&P[0]===f.P)F.out.push(bare(f));else for(const p of P)F.out.push({...bare(f),P:p})
    }
    for(const d of doors)F.flaps(d);
    return F.out
  }
  // (a face's box of texels)
  static box(f){const T=f.P.map(p=>Build3D.uv(f,p)),u=T.map(t=>t[0]),v=T.map(t=>t[1]);return[Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)]}
  // (where texel (u, v) of face f lies on it as it was laid flat, whatever its cloth's folds: Build3D.uv back)
  static at(f,u,v){const D=PX.MODEL_CAMERA.depth,a=(u-(f.uo||0))/f.su,w=[1,D*D,1];return f.O.map((c,i)=>c+(f.eu[i]*a+f.ev[i]*v)*w[i])}
  // (polygon P, the side of it where d is not under nought)
  static clip(P,d){
    const out=[];
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=d(a),db=d(b);if(da>=0)out.push(a);if(da>=0!==db>=0){const t=da/(da-db);out.push(a.map((v,j)=>v+(b[j]-v)*t))}}
    return out.filter((p,i)=>{const q=out[(i+1)%out.length];return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>1e-6})
  }
  static area(P){let x=0,y=0,z=0;for(let i=1;i<P.length-1;i++){const a=P[i].map((v,j)=>v-P[0][j]),b=P[i+1].map((v,j)=>v-P[0][j]);x+=a[1]*b[2]-a[2]*b[1];y+=a[2]*b[0]-a[0]*b[2];z+=a[0]*b[1]-a[1]*b[0]}return Math.hypot(x,y,z)/2}
  // The doors painted on the model's cloth: each of one part's, at one place along it.
  doors(faces){
    const K=FLAP3D,k=this.k,flat=Round3D.flat,by=new Map(),out=[];
    for(const f of faces){
      if(!Flap3D.cloth(f)||f.cls!=='wall'||!f.eu||!f.ev)continue;
      for(const d of f.dec||[])if(K.kinds.test(d.kind)){const key=f.part+'|'+d.u0+'|'+d.w;let g=by.get(key);if(!g)by.set(key,g={part:f.part,u0:d.u0,u1:d.u0+d.w,of:new Set()});g.of.add(f)}
    }
    for(const g of by.values()){
      const of=[...g.of].map(f=>({f,b:Flap3D.box(f)})),uc=(g.u0+g.u1)/2,under=of.filter(o=>o.b[0]<=uc+.01&&uc-.01<=o.b[1]).sort((a,b)=>a.b[2]-b.b[2])[0],N=[0,0];
      if(!under)continue;const foot=Flap3D.at(under.f,uc,under.b[2]);
      for(const o of of){const w=Math.min(o.b[1],g.u1)-Math.max(o.b[0],g.u0),l=Math.hypot(o.f.n[0],o.f.n[1]);if(w>0&&l>.2){N[0]+=o.f.n[0]/l*w;N[1]+=o.f.n[1]/l*w}}
      const nl=Math.hypot(...N);if(nl<1e-6)continue;N[0]/=nl;N[1]/=nl;
      const A=flat(foot),D=new FlapDoor(g.part,A,N),own=faces.filter(f=>Flap3D.cloth(f)&&f.part===g.part).flatMap(f=>f.P.map(p=>D.to(p)));
      const span=Math.max(...of.map(o=>o.b[1]))-Math.min(...of.map(o=>o.b[0])),top=Math.max(...own.map(p=>p[2])),deep=-Math.min(...own.map(p=>p[1]));
      // (an awning over the way in: what stands before the cloth, over its foot; its own roof's slope over it)
      let H=Math.min(K.tall*k,top*(under.f.round?K.cone:K.room));const W=Math.min(K.wide*k,span*K.span);
      for(const f of faces){if(f.tall||f.P.length<3)continue;const Q=f.P.map(p=>D.to(p)),qs=Q.map(p=>p[1]),xs=Q.map(p=>p[0]),z=Math.min(...Q.map(p=>p[2]));
        const lid=Math.max(...qs)>K.ahead*k&&Math.min(...qs)<K.lid.reach*k&&Math.min(...qs)>-K.ahead*k&&z>K.min*k,eave=f.part===g.part&&Flap3D.slope(f)&&f.n&&f.n[0]*N[0]+f.n[1]*N[1]>K.lid.out*Math.hypot(...f.n);
        if((lid||eave)&&Math.min(...xs)<W/2&&Math.max(...xs)>-W/2)H=Math.min(H,z-K.lid.under*k)}
      if(H<K.min*k||W<K.min*k)continue;
      const wall=Math.max(...of.filter(o=>!o.f.gable&&o.f.P.length===4).map(o=>o.b[3]-o.b[2]),0);
      out.push(D.shape(W/2,H,H*(wall>=H?K.shoulder.wall:K.shoulder.lean),Math.min(K.deep*k,deep*K.most),k))
    }
    return out
  }
  // (a point as it stands, from where a face's point lies)
  stand(p){const t=Round3D.flat(p);return[t[0],t[1],this.h(t[2])]}
  /* The way in behind what was cut out of face f (gone), through door d: that piece set back as the tent's dark, less far at the
     door's head; a side from each edge of it the door cut, the floor from its foot, each darker the deeper. */
  inside(f,gone,d){
    const K=FLAP3D,k=this.k,back=p=>{const t=d.to(p),r=d.r*(1-K.lean*Math.max(0,Math.min(1,t[2]/d.H))),s=this.stand(p);return[s[0]-d.N[0]*r,s[1]-d.N[1]*r,s[2]]};
    this.face(gone.map(back),K.back,3);
    for(let i=0;i<gone.length;i++){
      const a=gone[i],b=gone[(i+1)%gone.length],e=d.edge(a,b);if(e<0)continue;
      const floor=e===0,up=floor?K.lift*k:0,A=this.stand(a),B=this.stand(b),lift=p=>[p[0],p[1],p[2]+up];
      this.face([A,back(a),back(b),B].map(lift),floor?K.floor:f.mat,2);Object.assign(this.out.at(-1),{gloom:floor?K.gloom.floor:K.gloom.side},floor&&{lee:d.N.slice(0,2)});
      if(!floor)d.rim(e,a,b)
    }
  }
  // A door's two flaps, each drawn back from its side of the opening: fast at its shoulder, flared out at its foot.
  flaps(d){
    const K=FLAP3D.flap,k=this.k;
    for(const s of [-1,1]){
      const R=d.sides[s];if(!R.lo||!R.hi)continue;const lo=this.stand(R.lo),hi=this.stand(R.hi),o=.15*k,w=d.a*2*K.wide,out=K.out*k;
      this.face([[lo[0]+d.N[0]*o,lo[1]+d.N[1]*o,lo[2]],[lo[0]+d.e[0]*s*w+d.N[0]*out,lo[1]+d.e[1]*s*w+d.N[1]*out,lo[2]],[hi[0]+d.N[0]*o,hi[1]+d.N[1]*o,hi[2]]],d.mat,Math.max(0,(d.sh||0)-K.sh));
      this.out.at(-1).cloth=1
    }
  }
}
/* One door (part: its tent's part; A: the middle of its foot, as it lies on the true plan at its model's height; N: its way out):
   a pointed opening a wide to each side, H high, its shoulders at s, r deep. A point by it: [along its foot, out of it, up]. */
class FlapDoor{
  constructor(part,A,N){this.part=part;this.A=A;this.N=N;this.e=[N[1],-N[0]];this.sides={[-1]:{},1:{}}}
  to(p){const t=Round3D.flat(p),x=t[0]-this.A[0],y=t[1]-this.A[1];return[x*this.e[0]+y*this.e[1],x*this.N[0]+y*this.N[1],t[2]-this.A[2]]}
  // (its outline round from its foot: its foot, its right side and slope, its left slope and side; each edge's way in)
  shape(a,H,s,r,k){
    this.a=a;this.H=H;this.r=r;this.k=k;const P=[[-a,0],[a,0],[a,s],[0,H],[-a,s]];
    this.edges=P.map((p,i)=>{const q=P[(i+1)%5],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return t=>((t[0]-p[0])*-y+(t[2]-p[1])*x)/l});
    return this
  }
  // (is face f cut by it: cloth at its front that faces out of it, or lies flat by its foot; never a roof's slope)
  cuts(f){
    const K=FLAP3D,k=this.k,q=f.P.map(p=>this.to(p)[1]);if(Math.max(...q)>K.ahead*k||Flap3D.slope(f))return false;
    if(!this.mat&&f.part===this.part&&f.cls==='wall'){this.mat=f.mat;this.sh=f.sh}
    return f.n[0]*this.N[0]+f.n[1]*this.N[1]>.05*Math.hypot(...f.n)||Math.min(...q)>=-K.ahead*k
  }
  // (polygon P cut by it: {keep: what is left of it round the opening, gone: what was in it}; null: it is not in the opening)
  split(P){
    const K=FLAP3D,min=.02*this.k*this.k,d=this.edges.map(e=>p=>e(this.to(p)));let gone=P;
    for(const e of d){gone=Flap3D.clip(gone,e);if(gone.length<3)return null}
    if(Flap3D.area(gone)<min)return null;
    const keep=[];let rest=P;
    for(const i of [4,1,3,2,0]){const o=Flap3D.clip(rest,p=>-d[i](p));if(o.length>2&&Flap3D.area(o)>min)keep.push(o);rest=Flap3D.clip(rest,d[i]);if(rest.length<3)break}
    return{keep,gone}
  }
  // (the edge of it that both a and b lie on: -1, none)
  edge(a,b){const A=this.to(a),B=this.to(b);return this.edges.findIndex(e=>Math.abs(e(A))<1e-4&&Math.abs(e(B))<1e-4)}
  // (a cut edge of its side e, 1 the right and 4 the left: its lowest and highest points kept, where its flap hangs)
  rim(e,a,b){
    const R=e===1?this.sides[1]:e===4?this.sides[-1]:null;if(!R)return;
    for(const p of [a,b]){const w=this.to(p)[2];if(!R.lo||w<this.to(R.lo)[2])R.lo=p;if(!R.hi||w>this.to(R.hi)[2])R.hi=p}
  }
}
