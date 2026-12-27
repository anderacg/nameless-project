'use strict';
/* ---------- where a lord's men stand up on his house (the owner, 2026-12-27: "Make sure that lord houses or castles are guarded and
   make sure the building portions is realistic and can be garrisoned or guarded like having guared patrol around mansion or multi
   layer floor or structure like balcony or tower top") ----------
   The decks of a holding's centre, read off its model as the view draws it: every level place of it open to the sky with room for a
   man (LORD_DECKS.room px to each side of him within its parapet), LORD_DECKS.from px up or more: a great tower's top, a gatehouse's,
   a turret's, a balcony over the door, whatever its culture and its dice made of it. A new building needs no word here: give it such a
   place and it is manned. On each a man stands at its outer edge, looking out; on one long enough he paces that edge. Read once a
   picture and view, art only: nothing of it saved, no world's draw taken (townwatch.js TownWatch posts them) ---------- */
class LordDecks{
  static kept=new WeakMap();
  // (its decks at most n of them, the roomy ones first, each next one the furthest from those picked, up and across, so its floors
  //  and its corners are all watched; first the highest, by its door's side)
  static posts(t,l,n){const X=LORD_DECKS;if(!X.on||l.st!=='built'||n<=0)return [];const m0=lotMid(l),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.up-b.up)*X.tall),out=[],L=this.of(t,l).slice();
    for(const wide of [true,false]){const Q=L.filter(d=>d.wide===wide);
      while(out.length<n&&Q.length){let best=0,bv=-Infinity;Q.forEach((d,i)=>{const v=out.length?Math.min(...out.map(o=>far(o,d))):(d.y-m0.y)/2-Math.abs(d.x-m0.x)/2+d.up;if(v>bv){bv=v;best=i}});out.push(Q.splice(best,1)[0])}}
    return out.map((d,i)=>({k:'deck',key:'u'+i,...d}))}
  /* (the decks of lot l of holding t: {x, y: where he stands on the map, z: px up its picture, up: px up in 3D, wide: whether it is a roomy one, face: the
     way he looks, pts: the edge he paces, dep, ly: its ground line (the building's front)}) */
  static of(t,l){const s=lotSprite(t,l),v=footView(),c=this.kept.get(l);if(c&&c.s===s&&c.v===v&&c.x===l.x&&c.y===l.y)return c.L;
    const L=this.read(lotModel(t,l,v===3?2:1),l,s.width,v);this.kept.set(l,{s,v,x:l.x,y:l.y,L});return L}
  // (the ground its house takes as drawn: a castle's keep larger than its lot, gfx/structures.js lotDrawBox)
  static box(l){const N=l.n*TILE,b=lotBox(l),g=N*(lotK(l)-1);return{x0:b.x0-g/2,y0:b.y0-g,x1:b.x1+g/2,y1:b.y1}}
  static read(m,l,N,v){const X=LORD_DECKS,F=m.px&&m.px.F,off=F&&m.cell?modelOffset(m):null,out=[];if(!off)return out;
    const k=lotK(l),n=v===3?1:2,q0=k*N/m.cell,q=q0/n,D=PX.MODEL_CAMERA.depth,hi=trueHeight(m),x0=l.x*TILE+N*(1-k)/2,y0=l.y*TILE+N*(1-k),fr=(l.y+l.n)*TILE-1,cx=(l.x+l.n/2)*TILE,cy=(l.y+l.n/2)*TILE,
      at=(a,b)=>{const r=footLay([{x:a/n+off[0],y:b/n+off[1],w:0,h:0}],x0,y0,q0,m.cell,v)[0];return{x:r.x,y:r.y}};
    let lo=0;while(tallOf(lo*hi*q0)<X.from)lo++;const G=this.tops(F,lo-1,n),{W,H,Z,A}=G,half=(r,u)=>Math.max(1,Math.ceil(r*u/q-.5)),rx=half(X.room,1),ry=half(X.room,D),seen=new Int32Array(W*H);let nr=0;
    for(let i0=0;i0<W*H;i0++){if(seen[i0]||!A[i0]||tallOf(Z[i0]*hi*q0)<X.from)continue;
      // (a level place: its cells, and those a man has his room round him on)
      const C=[i0],z=Z[i0],id=++nr;seen[i0]=id;for(let h=0;h<C.length;h++){const i=C[h],x=i%W;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*H&&!seen[j]&&A[j]&&Math.abs(Z[j]-z)<.05){seen[j]=id;C.push(j)}}
      if(C.length<(2*rx+1)*(2*ry+1))continue;const fit=(i,a,b)=>{const x=i%W;if(x<a||x+a>=W)return false;for(let p=-b;p<=b;p++)for(let u=-a;u<=a;u++)if(seen[i+p*W+u]!==id)return false;return true};
      const S=C.filter(i=>fit(i,rx,ry));if(!S.length)continue;const P=S.map(i=>({i,...at(G.x0+i%W+.5,G.y0+Math.floor(i/W)+.5)})),mx=P.reduce((a,p)=>a+p.x,0)/P.length,my=P.reduce((a,p)=>a+p.y,0)/P.length;
      // (out from its building's middle; one over the middle looks out over the door)
      let ux=mx-cx,uy=my-cy;const d=Math.hypot(ux,uy);if(d<X.mid||Math.abs(ux)<X.mid&&uy>0){ux=0;uy=1}else if(Math.abs(ux)>=Math.abs(uy)){ux=Math.sign(ux);uy=0}else{uy=Math.sign(uy);ux=0}
      const e=Math.max(...P.map(p=>p.x*ux+p.y*uy)),E=P.filter(p=>p.x*ux+p.y*uy>e-q*.6/(uy&&v===3?D:1)).sort((a,b)=>a.x-b.x||a.y-b.y),mid=(ux?my:mx),near=E.reduce((a,p)=>Math.abs((ux?p.y:p.x)-mid)<Math.abs((ux?a.y:a.x)-mid)?p:a);
      // (the edge he paces: from there both ways while it is unbroken)
      const w=ux?W:1,own=new Set(E.map(p=>p.i));let a=near.i,b=near.i;while(own.has(a-w))a-=w;while(own.has(b+w))b+=w;const pa=P.find(p=>p.i===a),pb=P.find(p=>p.i===b),up=tallOf(z*hi*q0);
      const wd=half(X.wide,1),wp=half(X.wide,D);
      out.push({x:near.x,y:near.y,z:v===3?up:z*q0,up,wide:S.some(i=>fit(i,wd,wp)),face:Math.atan2(uy,ux),dep:fr+WALL_WATCH.foot,ly:fr,lx:cx,pts:Math.hypot(pb.x-pa.x,pb.y-pa.y)>=X.pace?[{x:pa.x,y:pa.y},{x:pb.x,y:pb.y}]:null})}
    return out}
  // (faces F from above, those reaching over lo, n cells a px of their picture (the 2D view's at half the 3D's detail: 2): each cell's highest (Z), and whether that is level (A))
  static tops(F,lo,n=1){const U=F.filter(f=>!f.ghost&&f.n&&f.n[2]>.05&&f.P&&f.P.length>2&&f.P.some(p=>p[2]>lo)).map(f=>n===1?f:{n:[f.n[0]/n,f.n[1]/n,f.n[2]],mat:f.mat,P:f.P.map(p=>[p[0]*n,p[1]*n,p[2]])});let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const f of U)for(const p of f.P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
    x0=Math.floor(x0);y0=Math.floor(y0);const W=Math.max(1,Math.ceil(x1)-x0),H=Math.max(1,Math.ceil(y1)-y0),Z=new Float32Array(W*H),A=new Uint8Array(W*H);
    // (row by row: what of it lies on the row's middle line, its first crossing of an edge to its last)
    for(const f of U){const P=f.P,n=f.n,O=P[0],c=P.length,lev=n[2]>.999&&!LORD_DECKS.not.includes(f.mat)?1:0;let p0=Infinity,p1=-Infinity;for(const p of P){p0=Math.min(p0,p[1]);p1=Math.max(p1,p[1])}
      for(let j=Math.max(0,Math.ceil(p0-y0-.5));j<H&&y0+j+.5<=p1;j++){const Y=y0+j+.5-1e-6;let a=Infinity,b=-Infinity;
        for(let h=0;h<c;h++){const p=P[h],r=P[(h+1)%c];if(p[1]>Y===r[1]>Y)continue;const x=p[0]+(r[0]-p[0])*(Y-p[1])/(r[1]-p[1]);if(x<a)a=x;if(x>b)b=x}
        const zy=O[2]-n[1]*(Y-O[1])/n[2],g=n[0]/n[2];for(let i=Math.max(0,Math.ceil(a-x0-.5)),w=j*W+i;i<W&&x0+i+.5<=b;i++,w++){const z=zy-g*(x0+i+.5-O[0]);if(z>Z[w]+1e-4){Z[w]=z;A[w]=lev}}}}
    return{x0,y0,W,H,Z,A}}
}
