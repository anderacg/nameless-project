'use strict';
/* Cloth in the 3D view (the owner, 2026-12-25: "Also make fabric strucutures or material actually look like fabric."): a model's
   faces of cloth (a tent's canvas, an awning, a yurt's hides: engine/model.js's cloth textures) hang as cloth does, where they were
   flat boards. A slope sags between its ridge and its eave, less along its seams; a cone's panel sags between its ribs; a wall hangs
   in soft folds that deepen to its hem. Each stays fast along the edges it shares, so it meets its neighbours as before, and keeps
   its own texels (a point moves square to its face). Its texels are softened and woven (soften, from gfx/build3d.js's relief), so a
   seam is a soft shade and not a board's joint. The 2D pictures are unchanged. Tunables: CLOTH3D */
const CLOTH3D={
  on:true,
  // the textures that are cloth (engine/model.js CLOTH, and plain linen)
  kinds:['canvas','canvasR','canvasB','awning','awningB','awningG','hide','linen'],
  // a slope: how deep it sags (a share of its run from eave to ridge; map px at most), how deep along a seam (a share of that), a
  // seam every so many texels, its rows from eave to ridge; a panel of three corners: its sag between its ribs at most this share
  // of its width, its rows; one of a cone's (narrower than this share of its run): the whole cone sags with it
  roof:{sag:.1,most:1.5,seam:.4,every:7,rows:4,rib:.15,panel:3,cone:.3},
  // a wall: its folds' depth at the hem (map px), how much of it half way up, a fold every so many map px, the least wall (map px
  // wide and tall) that folds
  wall:{fold:.3,mid:.55,every:1.8,min:2.5},
  // a valance, a strip of cloth hanging in the air under an awning: a tooth every so many map px, how much of its height is cut
  // away between two teeth, how high over the ground (map px) a strip is one
  dag:{every:1.6,cut:.7,high:2},
  // its texels: how much each differs from the next (the weave); kinds whose stripes are kept sharp
  weave:.03,sharp:/^awning/
};
class Cloth3D{
  static kind=f=>((PX.MODEL_EXTRA||{}).textures||{})[f.mat]||f.mat;
  static is=f=>CLOTH3D.kinds.includes(Cloth3D.kind(f));
  // (a model's faces, its cloth hung: k its fineness, its px a map px)
  static faces(m,faces){
    if(!CLOTH3D.on)return faces;const k=m.detail||1,out=[];
    for(const f of faces){
      if(!Cloth3D.is(f)){out.push(f);continue}
      // (a round one, a gable, a hem: as it lies, its texels soft all the same)
      const L=f.eu&&f.ev&&f.n&&!f.round&&!f.sm&&!f.tall&&!f.gable&&f.hb==null?Cloth3D.hang(f,k):null;
      if(L)out.push(...L);else out.push(Cloth3D.piece(f,f.P))
    }
    return out
  }
  static hang(f,k){
    const n=f.P.length;
    if(f.cls==='roof')return n===4?Cloth3D.slope(f,k):n===3?Cloth3D.panel(f,k):null;
    return f.cls==='wall'&&n===4?Cloth3D.folds(f,k):null
  }
  static mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  static push=(p,d,s)=>[p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s];
  static piece=(f,P)=>({...f,P,cloth:1});
  // (the way a slope sags: into it, square to it)
  static down=f=>f.n[2]>0?f.n.map(v=>-v):f.n;
  // A slope of four corners: its eave the lowest of its edges, hung in rows up to its ridge and in columns at its seams and between.
  static slope(f,k){
    const K=CLOTH3D.roof,M=Cloth3D.mix,P=f.P,z=i=>P[i%4][2]+P[(i+1)%4][2];let e=0;for(let i=1;i<4;i++)if(z(i)<z(e))e=i;
    const [A,B,C,D]=[0,1,2,3].map(i=>P[(e+i)%4]),run=Math.hypot(D[0]-A[0],D[1]-A[1],D[2]-A[2]);if(D[2]-A[2]<.5||run<2*k)return null;
    const ua=Build3D.uv(f,A)[0],ub=Build3D.uv(f,B)[0],len=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),h=K.every/2,S=[[0,0]];
    // (its columns: [how far along the eave, how deep]; at a seam, between two, and fast at both ends)
    if(Math.abs(ub-ua)>len*.5)for(let i=Math.ceil(Math.min(ua,ub)/h+.2);i*h<Math.max(ua,ub)-.2*h;i++)S.push([(i*h-ua)/(ub-ua),i%2?1:K.seam]);
    else for(let i=1,c=Math.max(2,Math.round(len/h));i<c;i++)S.push([i/c,i%2?1:K.seam]);
    S.push([1,0]);S.sort((a,b)=>a[0]-b[0]);
    const deep=Math.min(run*K.sag,K.most*k),dir=Cloth3D.down(f),at=(c,j)=>Cloth3D.push(M(M(A,B,c[0]),M(D,C,c[0]),j/K.rows),dir,deep*c[1]*Math.sin(Math.PI*j/K.rows)),out=[];
    for(let i=0;i<S.length-1;i++)for(let j=0;j<K.rows;j++)out.push(Cloth3D.piece(f,[at(S[i],j),at(S[i+1],j),at(S[i+1],j+1),at(S[i],j+1)]));
    return out
  }
  // (a rib's own way down, from a to the tip T: square to it in the upright plane it lies in, so the panel beside it says the same)
  static under(a,T){const r=[T[0]-a[0],T[1]-a[1],T[2]-a[2]],l=Math.hypot(...r),h=Math.hypot(r[0],r[1]);return h<1e-6?[0,0,0]:[r[0]*r[2]/(h*l),r[1]*r[2]/(h*l),-h/l]}
  /* A panel of three corners: its tip the highest, hung between its two ribs, deepest where it is widest. A cone's narrow panel
     sags along its ribs too, each by its rib's own way down, so the whole cone hangs between its pole and its eave and stays closed. */
  static panel(f,k){
    const K=CLOTH3D.roof,M=Cloth3D.mix,P=f.P,t=P.reduce((b,p,i)=>p[2]>P[b][2]?i:b,0),T=P[t],L=P[(t+1)%3],R=P[(t+2)%3],mid=M(L,R,.5);
    const run=Math.hypot(T[0]-mid[0],T[1]-mid[1],T[2]-mid[2]),wide=Math.hypot(R[0]-L[0],R[1]-L[1],R[2]-L[2]);if(T[2]-mid[2]<.5||wide<.5*k||run<2*k)return null;
    const deep=Math.min(run*K.sag,K.most*k,wide*K.rib),cone=wide<run*K.cone,dir=Cloth3D.down(f),n=K.panel,out=[],U=Cloth3D.push;
    // (a rib's sag by its own length, so the two panels that share it agree)
    const hung=(a,s)=>cone?U(M(a,T,s),Cloth3D.under(a,T),Math.min(Math.hypot(T[0]-a[0],T[1]-a[1],T[2]-a[2])*K.sag,K.most*k)*Math.sin(Math.PI*s)):M(a,T,s),row=j=>{const s=j/n;return[hung(L,s),U(hung(mid,s),dir,deep*Math.sin(Math.PI*s)*(1-s*.5)),hung(R,s)]};
    for(let j=0;j<n;j++){
      const a=row(j),b=row(j+1);
      if(j===n-1)out.push(Cloth3D.piece(f,[a[0],a[1],T]),Cloth3D.piece(f,[a[1],a[2],T]));
      else out.push(Cloth3D.piece(f,[a[0],a[1],b[1],b[0]]),Cloth3D.piece(f,[a[1],a[2],b[2],b[1]]))
    }
    return out
  }
  // A wall: fast along its head and at its corners, its folds out and in by turns, deeper down to its hem.
  static folds(f,k){
    const K=CLOTH3D.wall,R=Build3D.rect(f);if(!R||R.U1-R.U0<K.min*k)return null;
    if(R.V1-R.V0<K.min*k)return Cloth3D.valance(f,k,R);
    const top=R.at(R.U0,R.V1)[2]>R.at(R.U0,R.V0)[2],c=Math.max(2,Math.round((R.U1-R.U0)/(K.every*k))),vm=(R.V0+R.V1)/2,out=[];
    // (rows from its head down: [v, how much of the fold])
    const rows=[[top?R.V1:R.V0,0],[vm,K.mid],[top?R.V0:R.V1,1]],at=(i,r)=>Cloth3D.push(R.at(R.U0+(R.U1-R.U0)*i/c,r[0]),f.n,i&&i<c?K.fold*k*r[1]*(i%2?1:-.6):0);
    for(let i=0;i<c;i++)for(let j=0;j<2;j++){const Q=[at(i,rows[j+1]),at(i+1,rows[j+1]),at(i+1,rows[j]),at(i,rows[j])];out.push(Cloth3D.piece(f,top?Q:Q.reverse()))}
    return out
  }
  // A valance (R: its box of texels): its head straight, its foot cut in teeth, a whole tooth at each end.
  static valance(f,k,R){
    const K=CLOTH3D.dag,top=R.at(R.U0,R.V1)[2]>R.at(R.U0,R.V0)[2],head=top?R.V1:R.V0,foot=top?R.V0:R.V1;
    if(Math.min(R.at(R.U0,foot)[2],R.at(R.U1,foot)[2])<K.high*k||Math.abs(R.at(R.U0,head)[2]-R.at(R.U0,foot)[2])<.5)return null;
    const c=2*Math.max(1,Math.round((R.U1-R.U0)/(2*K.every*k))),at=(i,v)=>R.at(R.U0+(R.U1-R.U0)*i/c,v),low=i=>at(i,i%2?foot+(head-foot)*K.cut:foot),out=[];
    for(let i=0;i<c;i++){const Q=[low(i),low(i+1),at(i+1,head),at(i,head)];out.push(Cloth3D.piece(f,top?Q:Q.reverse()))}
    return out
  }
  /* A cloth face's texels (r: its box in the sheet D, S wide: gfx/buildings3d.js facesMesh): each softened by its neighbours along
     the face, so a seam is a soft shade, and woven, each a little lighter or darker than the next. An awning's stripes stay sharp. */
  static soften(r,D,S){
    const K=CLOTH3D,w=r.w,h=r.h,blur=!K.sharp.test(Cloth3D.kind(r.f)),row=new Float32Array(w*3),cl=i=>Math.max(0,Math.min(w-1,i));
    for(let j=-1;j<=h;j++){
      const cj=Math.max(0,Math.min(h-1,j)),o=((r.ay+j)*S+r.ax)*4,from=((r.ay+cj)*S+r.ax)*4;
      // (its own row as it was; the row over the first is the first's, the one under the last the last's)
      if(j<=cj)for(let i=0;i<w;i++)for(let c=0;c<3;c++)row[i*3+c]=D[from+i*4+c];
      for(let i=-1;i<=w;i++){
        const ci=cl(i),a=cl(ci-1),b=cl(ci+1),g=1+((r.u0+ci+r.v0+cj)&1?K.weave:-K.weave);
        for(let c=0;c<3;c++)D[o+i*4+c]=(blur?(row[a*3+c]+2*row[ci*3+c]+row[b*3+c])/4:row[ci*3+c])*g
      }
    }
  }
}
