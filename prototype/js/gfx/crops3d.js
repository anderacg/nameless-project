'use strict';

/* The crops of the fields and the garden plots, as models in the 3D view (the owner, 2026-12-24: "Fix the field models"; before, only
   grain had one, a few blades a plot, and all else was a flat picture). Each stands at the roots its painter gives (PX.worldCropFine),
   on a raised furrow; grain is sown over the whole plot. Placed once a plot, sent to the graphics chip only when other plots show.
   CROPS3D: sow: px between sown plants; furrow: its width, height and px a piece; rows: only every so many painted rows planted;
   tint: how far a plant's shade goes from its neighbour's; by crop: sown, its height by stage (h, px), its colours */
const CROPS3D={
  sow:2.2,furrow:[3.3,.75,4],tint:.2,
  wheat:{sown:true,h:{young:2.7,ripe:6.6,stubble:1.2},ear:[0xf7cf62,0xffe79a],stem:0xc79a45},
  barley:{sown:true,h:{young:2.4,ripe:5,stubble:1.1},ear:[0xe2c878,0xf8eab0],stem:0xb89a58},
  rye:{sown:true,h:{young:2.7,ripe:7.2,stubble:1.3},ear:[0xd9b878,0xf2dda4],stem:0xa8965c},
  hay:{sown:true,h:{young:2.4,full:4.6,stubble:1},ear:[0xb9a765,0xd8cb8a],stem:0x7fa04a},
  flax:{row:1},herbs:{row:1},veg:{row:1},turnips:{row:1},potato:{row:1},irrigated:{row:1},
  vines:{row:2},
  bloom:[0xd8584a,0xf0d050,0xe898b8,0xf4f0e4,0x9a7ad8,0xc6aaf2,0xf6c040],
  leaf:[0x3f6d2c,0x5c9138,0x7fb44c,0xa8d468]
};

// One plant, or one furrow or trellis piece, its foot at the origin. Its key: a name and, after ':', its colours' crop or flower.
class CropModel3D extends LeafModel3D{
  constructor(key){
    super();
    const [name,of]=key.split(':');
    this.name=of;this.of=CROPS3D[of]||null;this.flower=CROPS3D.bloom[of]||0;
    this.bend=[1,0,true];this[name]()
  }
  // Thin leaves take their light from above and outward, whichever side shows (Wind3D.thin), so a stand is lit as the ground under it.
  geometry(){
    const g=super.geometry(),N=g.attributes.normal,p=this.pos;
    for(let i=0;i<N.count;i++){
      let x=N.getX(i),y=N.getY(i),z=N.getZ(i);
      if(x*p[3*i]+y*.6+z*p[3*i+2]<0){x=-x;y=-y;z=-z}
      const Y=y*.6+.8,l=Math.hypot(x*.6,Y,z*.6)||1;
      N.setXYZ(i,x*.6/l,Y/l,z*.6/l)
    }
    return g
  }
  at(a,r,y){return [r*Math.cos(a),y,r*Math.sin(a)]}
  // a leaf from the foot out to r, its middle at height mid, its tip at tip
  leaf(a,r,mid,tip,w,c,y=0){
    const m=this.at(a,r*.55,mid),t=this.at(a,r,tip),s=[-w*Math.sin(a),0,w*Math.cos(a)];
    const l=[m[0]-s[0],m[1],m[2]-s[2]],q=[m[0]+s[0],m[1],m[2]+s[2]],f=this.at(a,.12,y);
    this.face(c,[f,l,q]);this.face(c,[l,t,q])
  }
  ball(x,y,z,r,h,colors,n=6){
    const ring=(k,v)=>Array.from({length:n},(_,i)=>{const t=-i*2*Math.PI/n+v;return [x+r*k*Math.cos(t),y+h*v,z+r*k*Math.sin(t)]});
    const a=ring(.6,0),b=ring(1,.42),c=ring(.62,.86),top=[x,y+h,z];
    this.belt(a,b,colors);this.belt(b,c,colors.slice(1).concat(colors[0]));
    for(let i=0;i<n;i++)this.face(colors[colors.length-1],[c[i],c[(i+1)%n],top])
  }
  spike(x,y,z,r,h,c,d){
    this.face(c,[[x-r,y+h*.4,z],[x,y,z],[x+r,y+h*.4,z],[x,y+h,z]]);
    this.face(d,[[x,y+h*.4,z-r],[x,y,z],[x,y+h*.4,z+r],[x,y+h,z]])
  }
  // Sown plants are a px high, drawn as tall as their crop stands.
  blades(){
    this.bend=[1,.2,true];
    for(let i=0;i<6;i++){const a=i*2.4;this.leaf(a,.5+.5*(i%3)*.5,.62,.72+.28*((i*5)%3)/2,.14,CROPS3D.leaf[1+i%3])}
  }
  ears(){
    this.bend=[1,.17,true];
    const {ear:[dark,light],stem}=this.of;
    for(let i=0;i<5;i++){
      const a=i*2.51,r=i?.82:0,x=r*Math.cos(a),z=r*Math.sin(a),h=.86+.14*((i*3)%5)/4,k=.72;
      this.face(stem,[[x*k-.11,0,z*k],[x*k+.11,0,z*k],[x,h*.72,z]]);
      this.spike(x,h*.62,z,.26,h*.4,i%2?dark:light,i%2?light:dark)
    }
    this.leaf(1.1,.9,.44,.36,.12,stem);this.leaf(4.2,.9,.5,.4,.12,stem)
  }
  meadow(){
    this.bend=[1,.22,true];
    for(let i=0;i<7;i++){const a=i*2.4;this.leaf(a,.6+.24*(i%3),.6,.7+.3*((i*4)%7)/6,.13,CROPS3D.leaf[i%3])}
    const [dark,light]=this.of.ear;
    for(const [x,z] of [[.3,.5],[-.5,-.2]])this.spike(x,.68,z,.13,.36,dark,light)
  }
  cut(){
    for(let i=0;i<5;i++){
      const a=i*2.51,r=.8*(i%3)/2,x=r*Math.cos(a),z=r*Math.sin(a),h=.7+.3*(i%2);
      this.face(this.of.stem,[[x-.13,0,z],[x+.13,0,z],[x+.09,h,z],[x-.09,h,z]]);
      this.face(this.of.ear[0],[[x,0,z-.13],[x,0,z+.13],[x,h*.94,z+.09],[x,h*.94,z-.09]])
    }
  }
  sprout(){
    this.bend=[2,.12,true];
    for(let i=0;i<5;i++)this.leaf(i*2.4,.95+.2*(i%2),1.05,1.35-.3*(i%2),.24,CROPS3D.leaf[1+i%3])
  }
  cabbage(){
    for(let i=0;i<7;i++)this.leaf(i*.898,1.95,.74,.95,.72,[0x4d8240,0x5f984a,0x72aa54][i%3]);
    this.ball(0,.22,0,1.16,1.5,[0x86b85c,0x9ccb6c,0xb8dd86,0xcfeaa2])
  }
  kale(){
    this.bend=[3,.1,true];
    for(let i=0;i<9;i++)this.leaf(i*2.4,1.75-.12*i,1.1+.17*i,1+.27*i,.5,[0x2e5a4a,0x4e8466,0x6ba57c,0x86b890][i%4])
  }
  leek(){
    this.bend=[4,.3,true];
    this.lathe4(.36,.27,1.7,[0xf2f2df,0xdfe6c4]);
    for(let i=0;i<6;i++)this.leaf(i*1.05+.2,1.25+.4*(i%2),3.1,3.5-.7*(i%2),.24,[0x4c7f4c,0x68a05a,0x86ba6c][i%3],1.5)
  }
  lathe4(r,k,h,c,y=0){
    const ring=(q,v)=>Array.from({length:5},(_,i)=>this.at(-i*Math.PI*.4,q,v)),a=ring(r,y),b=ring(k,y+h);
    this.belt(a,b,c);this.face(c[0],b)
  }
  carrot(){
    this.bend=[3,.3,true];this.lathe4(.52,.34,.55,[0xec8a30,0xf6a44c]);
    for(let i=0;i<8;i++)this.leaf(i*2.4,.85+.13*(i%4),1.8+.2*(i%3),2.1+.3*(i%3),.17,CROPS3D.leaf[i%4],.5)
  }
  turnip(){
    this.bend=[3,.25,true];this.ball(0,-.2,0,1,1.35,[0xece4ea,0xe4cfe0,0xb06aa2,0xa85a9a]);
    for(let i=0;i<6;i++)this.leaf(i*1.05,1.6,2.1,2.5-.6*(i%2),.36,CROPS3D.leaf[i%3+(i%2)],1)
  }
  potato(){
    this.bend=[3,.12,true];
    for(let i=0;i<8;i++)this.leaf(i*.785,1.75,1.05,1.1,.52,CROPS3D.leaf[i%3]);
    this.ball(0,.5,0,1.15,1.5,[0x3f6d2c,0x568a36,0x6fa444]);
    for(let i=0;i<3;i++){const p=this.at(i*2.1+.4,.7,1.75);this.spike(...p,.3,.5,0xf6f2e0,0xe6dcb8)}
  }
  greens(){
    this.bend=[3,.12,true];
    for(let i=0;i<8;i++)this.leaf(i*2.4,1.55-.08*i,.9+.17*i,.9+.24*i,.46,[0x46803a,0x5c9a40,0x7cbc50,0xa8dc6a][i%4])
  }
  stems(heads){
    this.bend=[4,.7,true];
    for(let i=0;i<6;i++){
      const a=i*2.4,r=i?.45+.4*(i%3)/2:0,x=r*Math.cos(a),z=r*Math.sin(a),h=3.3+.8*((i*5)%6)/5,c=heads===0xb8904e?0xb9a060:0x6e9a48;
      this.face(c,[[x*.6-.09,0,z*.6],[x*.6+.09,0,z*.6],[x,h,z]]);
      this.leaf(a,.6,h*.5,h*.62,.1,c);this.spike(x,h-.25,z,.36,.6,heads,heads===0xb8904e?0xd8b878:0xb4c6fa)
    }
  }
  flax(){this.stems(0x6f8ce6)}
  bolls(){this.stems(0xb8904e)}
  herb(){
    this.bend=[3,.25,true];
    for(let i=0;i<7;i++)this.leaf(i*.9,1.2,.75,.85+.2*(i%2),.36,CROPS3D.leaf[i%3]);
    for(let i=0;i<6;i++){const p=this.at(i*2.4,i?.4+.35*(i%2):0,.8+.3*(i%3));this.spike(...p,.34,.95,this.flower,new THREE.Color(this.flower).multiplyScalar(.8).getHex())}
  }
  sage(){
    this.bend=[3,.15,true];
    for(let i=0;i<9;i++)this.leaf(i*2.4,1.35-.09*i,.8+.14*i,.9+.17*i,.36,[0x6e8a62,0x94a888,0xb4c4a4][i%3])
  }
  // A trellis piece runs 4 px along x: its wires, the vine on them; its post stands at one end.
  post(){this.pole(0,7.3,.42,0x7a5836)}
  pole(x,h,w,c){const r=y=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w/2,y,j*w/2]),a=r(0),b=r(h);this.belt(a,b,[c,0x9a7a50]);this.face(0xb8966a,b)}
  wires(){for(const y of [3.6,6.4])this.face(0x8a8478,[[-2,y,0],[2,y,0],[2,y+.16,0],[-2,y+.16,0]])}
  cane(){this.wires();this.pole(.2,3.7,.3,0x6a4a2c);for(const s of [-1,1])this.face(0x6a4a2c,[[.2,3.4,0],[.2+s*1.9,3.75,.1],[.2+s*1.9,4,.1]])}
  vine(){
    this.cane();
    const c=[0x46702f,0x5c8a3a,0x7eab4c,0x98c05a];
    this.ball(-1.2,3.7,.1,1.2,2.4,c,5);this.ball(.9,4.4,-.1,1.35,2.6,c,5);this.ball(.1,3,.15,.95,1.7,c,5)
  }
  grapes(){
    this.vine();
    for(const [x,y,z] of [[-1.1,2.3,.85],[.7,2.8,-.95],[1.2,3,.9]])this.ball(x,y+1.5,z,.46,-1.7,[0x7a4a8a,0x6a3a7a,0x4e2e62],5)
  }
  // Coloured by its soil.
  furrow(){
    const [w,h,l]=CROPS3D.furrow,P=[[-w/2,-.15],[-w*.24,h*.86],[0,h],[w*.24,h*.86],[w/2,-.15]],c=[0xb8b0a4,0xf4eee4,0xffffff,0xa89f94];
    for(let i=0;i<4;i++)this.face(c[i],[[-l/2-.04,P[i][1],P[i][0]],[l/2+.04,P[i][1],P[i][0]],[l/2+.04,P[i+1][1],P[i+1][0]],[-l/2-.04,P[i+1][1],P[i+1][0]]])
  }
  // a piece of clipped hedge, 4 px along x: a loaf, its top lit, its leaves uneven; its ends meet the next piece's
  hedge(){
    const S=[[-1.25,-.3],[-1.5,1.5],[-1.3,3],[-.6,3.8],[.6,3.8],[1.3,3],[1.5,1.5],[1.25,-.3]],c=[0x2c5224,0x3a6a2a,0x4c8234,0x68a044],M=S.length-1;
    const e=(i,j,s)=>(hs(i%5,j,s)-.5)*.36,at=(i,j)=>[-2.1+4.2*i/5,S[j][1]+(j&&j<M?e(i,j,41):0),S[j][0]+(j&&j<M?e(i,j,42):0)];
    for(let i=0;i<5;i++)for(let j=0;j<M;j++){
      const n=Math.min(j,M-1-j),q=hs(i,j,43),a=at(i,j),b=at(i+1,j),d=at(i+1,j+1),f=at(i,j+1);
      this.face(c[Math.min(3,n+(q>.7?1:0))],[a,b,d]);this.face(c[Math.max(0,n-(q<.3?1:0))],[a,d,f])
    }
    for(const i of [0,5])this.face(c[1],S.map((_,j)=>at(i,j)))
  }
  // a piece of dry-stone wall, 4 px along x: courses of uneven stones, each its own grey, a cap over them (white in the snow)
  drystone(){
    const C=[0xa6a8b0,0x8e909a,0x7c7e88,0x6a6c76],R=[[1.05,-.3,1.3],[.98,1.2,2.3],[.9,2.2,3.2]],cap=this.name==='snow'?0xf4f7ff:0xc4c6ce;
    R.forEach(([d,y,Y],j)=>{
      const n=3,off=j%2?.45:0;
      for(let i=0;i<n;i++)for(const s of [-1,1]){
        const e=t=>(hs(i+j*5,s+3,t)-.5)*.2,x=-2+4*(i?i/n+off*.2:0),X=-2+4*(i<n-1?(i+1)/n+off*.2:1),c=C[Math.floor(hs(i+j*3,s+2,47)*4)],z=s*(d+e(1)),f=s*(d-.12);
        this.face(c,[[x+.05,y+.05,f],[X-.05,y+.05,f],[X-.12,Y-.06+e(2)*.5,z],[x+.12,Y-.06,z]]);
        this.face(0x4a4c56,[[x,y,s*(d-.2)],[X,y,s*(d-.2)],[X,Y,s*(d-.2)],[x,Y,s*(d-.2)]])
      }
    });
    for(let i=0;i<2;i++){
      const x=-2+2*i+.04,X=x+1.92,h=3.75+(hs(i,4,48)-.5)*.4,ring=(w,y,o)=>[[x+o,y,-w],[x+o,y,w],[X-o,y,w],[X-o,y,-w]],a=ring(1.15,3.1,0),b=ring(.95,h,.12);
      this.belt(a,b,[C[i],C[1]]);this.face(cap,b)
    }
  }
  // a piece of palisade, 4 px along x: sharpened stakes side by side, none quite straight, a lashed rail behind
  stakes(){
    const C=[0x6a4626,0x8a6038,0x5a3c22,0x785030];
    for(let i=0;i<4;i++){
      const e=s=>hs(i,s,49)-.5,x=-1.5+i,h=5.4+e(1)*1.4,r=.36+e(2)*.08,tip=[x+e(3)*.5,h+1.1,e(4)*.4],ring=(y,u,v)=>Array.from({length:5},(_,k)=>{const a=-k*Math.PI*2/5;return [x+u+r*Math.cos(a),y,v+r*Math.sin(a)]});
      const a=ring(-.3,0,0),b=ring(h,e(3)*.4,e(4)*.3);this.belt(a,b,C);for(let k=0;k<5;k++)this.face(0xc89c64,[b[k],b[(k+1)%5],tip])
    }
    for(const [y,Y] of [[2.6,3.1]])this.belt([[-2.05,y,-.36],[-2.05,Y,-.36],[-2.05,Y,-.7],[-2.05,y,-.7]],[[2.05,y,-.36],[2.05,Y,-.36],[2.05,Y,-.7],[2.05,y,-.7]],[0x5a3c22,0x7a5432])
  }
  bush(){this.ball(0,-.2,0,1.25,2.5,[0x24563a,0x3a7e52,0x4f9862,0x62ac70],7)}
}

class Crops3D extends PropInstances3D{
  static VEG=['cabbage','leek','carrot'];
  static HERBS=['herb:5','sage','herb:6','herb:3'];
  constructor(V){super(V);Wind3D.thin(Wind3D.of(V).material(this.solid));this.shown=[];this.was=[]}
  build(key){return {geo:new CropModel3D(key).geometry(),mat:this.solid}}
  // (a crop's model at stage in its painted row r; null: bare earth)
  static model(kind,stage,r=0){
    if(CROPS3D[kind]?.sown)return stage==='bare'?null:stage==='stubble'?'cut:'+kind:stage==='young'?'blades':(kind==='hay'?'meadow:':'ears:')+kind;
    if(kind==='vines')return stage==='fruit'?'grapes':stage==='leaf'?'vine':'cane';
    if(stage==='bare'||stage==='stubble')return null;
    if(stage==='young')return 'sprout';
    return {veg:Crops3D.VEG[r%3],herbs:Crops3D.HERBS[r%4],turnips:'turnip',potato:'potato',irrigated:'greens',flax:stage==='ripe'?'bolls':'flax'}[kind]
  }
  begin(){this.shown.length=0}
  show(o,lay){this.shown.push(o.beds3??=lay())}
  // Keep the last pass's buffers while the same plots show.
  end(){
    const A=this.shown,B=this.was;
    if(A.length===B.length&&A.every((v,i)=>v===B[i]))return;
    this.was=A.slice();super.begin();
    for(const bed of A)for(const [key,x,y,z,k,a,h,r,g,b] of bed)this.add(key,x,y,z,k,a,h,r,g,b);
    super.end();
    for(const [key,g] of this.groups)g.mesh.castShadow=/^(vine|grapes|hedge|bush|post|drystone|stakes)/.test(key)
  }
  plot(p){if(!PX.CROP_PLANTS[p.kind])return false;this.show(p,()=>this.bed(p));return true}
  bed(p){
    const out=[],C=CROPS3D[p.kind],f=p.fine,N=TILE*f,X=p.tx*TILE,Z=p.ty*TILE,R=PX.CROP_PLANTS[p.kind].row;
    const on=(x,z)=>x>=0&&z>=0&&x<TILE&&z<TILE&&p.mask[Math.floor(z*f)*N+Math.floor(x*f)];
    const put=(key,x,z,k,a,h,lift=0,c)=>{
      const s=1+(hs(X+x*3,Z+z*3,17)-.5)*CROPS3D.tint*(c?.6:1),[r,g,b]=c||[1,1,1];
      out.push([key,X+x,up3(X+x,Z+z)+lift,Z+z,k,a,h,r*s,g*s,b*s])
    };
    if(C.sown&&p.stage!=='bare'){
      const key=Crops3D.model(p.kind,p.stage),n=Math.round(TILE/CROPS3D.sow),d=TILE/n,k=p.stage==='stubble'?1:p.kind==='hay'?1.8:1.3;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const e=s=>hs(p.tx*n+i,p.ty*n+j,s),x=(i+.5+(e(1)-.5)*.7)*d,z=(j+.5+(e(2)-.5)*.7)*d;
        if(on(x,z)&&e(3)>.03)put(key,x,z,k,e(4)*Math.PI*2,C.h[p.stage]*(.84+.32*e(5)))
      }
      return out
    }
    const soil=new THREE.Color(PX.WORLD_SOIL[p.clim]||PX.WORLD_SOIL.grass),white=p.snow*.55,c=[soil.r,soil.g,soil.b].map(v=>v*1.12+(.9-v*1.12)*white);
    const off=(((p.variant|0)%4+4)%4>>1)*3,wet=p.kind==='irrigated'?new Set(p.roots.filter((v,i)=>i%2)):null,[,rise,len]=CROPS3D.furrow,every=C.row||1;
    const line=r=>(r*R+off+R-1)%N;
    // (grain's rows are painted far apart: bare, its earth is ploughed at the other crops' width)
    const furrows=C.sown?Array.from({length:4},(_,i)=>i*4+2):Array.from({length:N/R},(_,r)=>r).filter(r=>!(r%every)&&(!wet||wet.has(line(r)))).map(r=>(line(r)+1)/f);
    for(const z of furrows)for(let x=len/2;x<TILE;x+=len)if(on(x,Math.min(z,TILE-.1)))put('furrow',x,Math.min(z,TILE-.1),1,0,1,0,c);
    for(let i=0;i<p.roots.length;i+=2){
      const u=p.roots[i],v=p.roots[i+1],r=Math.round(((v-off-R+1+N)%N)/R);
      if(!p.mask[v*N+u]||r%every)continue;
      const x=(u+.5)/f,z=Math.min(TILE-.1,(v+1)/f),e=s=>hs(X*f+u,Z*f+v,s),key=Crops3D.model(p.kind,p.stage,r+(p.variant|0));
      if(!key)continue;
      if(p.kind==='vines'){put(key,x,z,1,e(1)<.5?0:Math.PI,.94+.12*e(2),rise*.6);if((u>>3)%2===0)put('post',Math.max(.3,x-2),z,1,0,1);continue}
      if(PX.CROP_PLANTS[p.kind].step<8&&(u>>2)%2&&p.kind!=='flax')continue;
      const k=.9+.24*e(2);put(key,x,z,k,e(1)*Math.PI*2,k*(.94+.12*e(3)),rise*.8)
    }
    return out
  }
  // A garden's plants: each [kind, x, z, k], px in its dressing d.
  garden(d){
    if(d.cv.plants)this.show(d,()=>d.cv.plants.map(([key,x,z,k,a])=>{
      const X=d.x+x,Z=d.y+z,s=1+(hs(X*2,Z*2,17)-.5)*CROPS3D.tint;
      return [key,X,up3(X,Z),Z,k,a??hs(X*2,Z*2,18)*Math.PI*2,/^(hedge|drystone|stakes)/.test(key)?k:k*(.9+.2*hs(X*2,Z*2,19)),s,s,s]
    }))
  }
}
