'use strict';

// One weather reading per view. Bend in world space even on rotated, unevenly scaled instances.
class Wind3D{
  static of(view){return view.wind??=new Wind3D()}
  constructor(){
    this.air={value:new THREE.Vector4()};
    // (the shadows' depth: the wind's steady lean, not its gusts (the owner, 2026-12-20: "Shall we enhance and optimize them?":
    //  the sun's map is drawn again every second or so, so a gust's sway in it froze and then jumped)
    this.depth=this.material(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),true)
  }
  still(){return this.air.value.set(0,0,0,0)}
  update(x,y,t=performance.now()/1000,weather){
    const n=Wind.read(x,y,t,weather);
    if(!WIND.on||!n.sway)return this.still();
    const ease=from=>Math.max(0,n.s-from)/(1-from);
    return this.air.value.set(t,n.d,ease(WIND.calm),ease(WIND.tree.from))
  }
  material(m,steady=false){
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+(steady?'-wind-steady':'-wind');
    m.onBeforeCompile=(s,r)=>{
      compile.call(m,s,r);
      s.uniforms.foliageWind=this.air;
      s.vertexShader='uniform vec4 foliageWind; attribute vec2 flex;\n'+
        (steady?'attribute vec2 leafy;\n':'')+
        s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(steady?Wind3D.bend.replace(Wind3D.gust,'.5')+'transformed*=1.-step(.5,leafy.x);\n':Wind3D.bend))
    };
    return m
  }
  // Leaves are thin: a back lit as its front, by the way its geometry says it looks.
  static thin(m){
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-thin';
    m.onBeforeCompile=(s,r)=>{
      compile.call(m,s,r);
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))
    };
    return m
  }
  static gust='.5+.32*sin(phase)+.18*sin(phase*1.63+foot.y*.11)';
  static bend=`
    #ifdef USE_INSTANCING
      float force=dot(flex,foliageWind.zw);
      if(force>0.){
        vec2 foot=instanceMatrix[3].xz;
        float time=foliageWind.x, dir=foliageWind.y;
        float phase=time*1.9-dir*foot.x*.10+foot.y*.06;
        float gust=${Wind3D.gust};
        float lean=dir*force*(.22+.78*gust*gust)*instanceMatrix[1].y;
        vec3 dx=instanceMatrix[0].xyz,dz=instanceMatrix[2].xyz;
        transformed.xz+=lean*vec2(dx.x/dot(dx,dx),dz.x/dot(dz,dz));
      }
    #endif
  `
}

class LeafModel3D extends PropBatch3D{
  constructor(){super();this.leafy=[];this.turned=[];this.sway=[]}
  // Per vertex: the maximum travel for light stems or woody plants in model units; leafy: x a spray (its mass casts the shadow, not
  // its leaves), y how far it takes the ground's colour.
  geometry(){
    const g=super.geometry(),n=g.attributes.position.count,flex=new Float32Array(2*n),leafy=new Float32Array(2*n);
    const [height,travel,stem]=this.bend,N=g.attributes.normal;
    for(let i=0;i<n;i++){
      const y=Math.max(0,this.pos[3*i+1]/height),L=this.leafy[i],T=this.turned[i];
      flex[2*i+(stem?0:1)]=this.sway[i]??travel*y*(stem?1:y);
      if(L){leafy[2*i]=L[0];leafy[2*i+1]=L[1]}
      if(T)N.setXYZ(i,T[0],T[1],T[2])
    }
    g.setAttribute('flex',new THREE.BufferAttribute(flex,2));
    g.setAttribute('leafy',new THREE.BufferAttribute(leafy,2));
    return g
  }
  // Share vertices within a leaf cluster so its light turns smoothly over the crown.
  crown(x,y,z,r,h,seed,n,cone=false){
    const u0=(this.tile%4)*16;
    const vertex=(dx,dy,dz,shade,u,v)=>{
      const c=this.tint.setHex(this.leaf[shade]);
      if(this.snow&&dy>.48)c.setHex(dy>.85?0xffffff:0xc4d6e0);
      this.col.push(c.r,c.g,c.b);
      this.uv.push((u0+.5+15*u)/64,(.5+15*v)/64);
      this.pos.push(x+r*dx,y+h*dy,z+r*dz);
      return this.pos.length/3-1
    };
    const foot=vertex(0,0,0,0,.5,0),tip=vertex(.04,1,-.05,4,.5,1);
    const ring=(radius,level,offset)=>Array.from({length:n},(_,i)=>{
      const a=(i+offset+seed*.37)*Math.PI*2/n,d=radius*(.92+hs(seed,i,23)*.16);
      const v=hs(i,seed,12),t=level+(v-.5)*(cone?.19:.11);
      const upper=level>.5,shade=upper?(v>.7?4:3):(v>.4?2:1);
      const u=n%2&&i===n-1?.5:(i+seed)%2;
      return vertex(d*Math.cos(a),t,d*Math.sin(a),shade,u,upper?0:1)
    });
    const low=ring(1,cone?.12:.32,0),high=ring(cone?.48:.85,cone?.57:.75,.5);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      this.idx.push(foot,low[i],low[j],low[i],high[i],low[j],low[j],high[i],high[j],high[i],tip,high[j])
    }
    return high
  }
}

// Leaves, wood and ground for anything a tree stands in: masses under sprays (TREE3D, treeart3d.js). Kept in the model's own units.
class LeafyModel3D extends LeafModel3D{
  bend=[1,0,false];tile=13;
  // the sheet has the sprays above the props' tiles
  geometry(){
    const g=super.geometry(),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)/2);
    return g
  }
  // tree m taken in, its foot at (x, y, z), k times its size
  absorb(m,x,y,z,k){
    const s=this.pos.length/3,[height,travel]=m.bend;
    for(let i=0;i<m.pos.length;i+=3){
      const h=Math.max(0,m.pos[i+1]/height);
      this.pos.push(x+k*m.pos[i],y+k*m.pos[i+1],z+k*m.pos[i+2]);
      this.sway[s+i/3]=k*travel*h*h;this.leafy[s+i/3]=m.leafy[i/3];this.turned[s+i/3]=m.turned[i/3]
    }
    for(const v of m.col)this.col.push(v);for(const v of m.uv)this.uv.push(v);for(const v of m.idx)this.idx.push(s+v)
  }
  // a quad of a spray's tile: its corners along the tile's foot, then its head; cols a corner's colour each; look: the way all of it is lit
  card(P,tile,cols,look,leafy=[1,0],span=[0,1]){
    const i=this.pos.length/3,X=tile%4*16,Y=(tile>>2)*16,l=Math.hypot(...look)||1,T=look.map(v=>v/l);
    for(let j=0;j<4;j++){
      const c=this.tint.setHex(cols[j]),u=span[j===1||j===2?1:0],v=j>1?0:1;
      this.pos.push(...P[j]);this.col.push(c.r,c.g,c.b);
      this.uv.push((X+.05+15.9*u)/64,2-(Y+.05+15.9*v)/64);
      this.leafy[i+j]=leafy;this.turned[i+j]=T
    }
    this.idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // a crown of masses ([x, y, z, radius, half its height]), dark inside, sprays over all that is not inside another; each lit as the
  // whole crown is round, light at its top; n: sprays a mass
  foliage(masses,{tile=['broad','broad2'],n=9,seed=1,size=TREE3D.spray.size,sides=5,core=true}={}){
    const K=TREE3D,lo=Math.min(...masses.map(m=>m[1]-m[4])),hi=Math.max(...masses.map(m=>m[1]+m[4])),W=masses.reduce((s,m)=>s+m[3],0);
    const cx=masses.reduce((s,m)=>s+m[0]*m[3],0)/W,cz=masses.reduce((s,m)=>s+m[2]*m[3],0)/W,cy=lo+(hi-lo)*.38;
    const leaf=this.leaf,snow=this.snow;
    if(core){
      const dark=v=>leaf[Math.max(0,v-K.core.dark)];
      this.leaf=leaf.map((_,k)=>dark(Math.min(k,3)));
      for(const [k,[x,y,z,r,h]] of masses.entries())this.crown(x,y-h*K.core.fill,z,r*K.core.fill,2*h*K.core.fill,seed+k,sides);
      this.leaf=leaf
    }
    for(const [k,[x,y,z,r,h]] of masses.entries())for(let i=0;i<n;i++){
      const e=1-1.72*(i+.5)/n,a=i*2.4+seed+k*1.7,c=Math.sqrt(1-e*e),d=[c*Math.cos(a),e,c*Math.sin(a)],p=[x+d[0]*r*.86,y+d[1]*h*.86,z+d[2]*r*.86];
      if(masses.some((m,q)=>q!==k&&((p[0]-m[0])/m[3])**2+((p[1]-m[1])/m[4])**2+((p[2]-m[2])/m[3])**2<.62))continue;
      const q=j=>hs(i+31*k,seed+j,61)-.5,up=(p[1]-lo)/(hi-lo),look=[p[0]-cx,(p[1]-cy)+K.spray.sky*(hi-lo),p[2]-cz];
      const T=K.spray.turn*2,face=[d[0]+T*q(1),d[1]*r/h+T*q(2),d[2]+T*q(3)],s=r*size*(.85+.5*(q(4)+.5));
      const tone=Math.max(0,Math.min(4,Math.round(.95+K.tone*up+1.7*q(5)+.6*d[1]))),low=leaf[Math.max(0,tone-1)];
      const white=snow&&d[1]>.15?(d[1]>.6?0xffffff:0xd7e4ee):0;
      this.spray(p,face,s,s*Math.min(1.15,Math.max(.6,h/r)),q(6)*6.28,TreeArt3D.tiles[tile[(i+k)%tile.length]],[low,low,white||leaf[tone],white||leaf[tone]],look)
    }
  }
  // a spray about p, w and h half its size, looking the way of face, turned round it by roll
  spray(p,face,w,h,roll,tile,cols,look,leafy){
    const l=Math.hypot(...face)||1,[a,b,c]=face.map(v=>v/l),f=Math.hypot(a,c);
    const U=f>.05?[c/f,0,-a/f]:[1,0,0],V=[b*U[2]-c*U[1],c*U[0]-a*U[2],a*U[1]-b*U[0]],C=Math.cos(roll),S=Math.sin(roll);
    const at=(u,v)=>{const x=w*u*C-h*v*S,y=w*u*S+h*v*C;return [0,1,2].map(k=>p[k]+U[k]*x+V[k]*y)};
    this.card([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],tile,cols,look,leafy)
  }
  // a bough or frond from foot f out along angle a: its reach, how its spine goes (heights over f at each joint), half its width and
  // how far its sides hang; spine and rim: their colours from the foot out. It casts its own shadow.
  bough(f,a,reach,rises,half,hang,tile,spine,rim){
    const c=Math.cos(a),s=Math.sin(a),n=rises.length-1,at=(u,h,w)=>[f[0]+c*u-s*w,f[1]+h,f[2]+s*u+c*w];
    for(let i=0;i<n;i++)for(const k of [-1,1]){
      const u=reach*i/n,v=reach*(i+1)/n;
      this.card([at(u,rises[i]-hang,k*half),at(v,rises[i+1]-hang,k*half),at(v,rises[i+1],0),at(u,rises[i],0)],tile,
        [rim[0],rim[1],spine[1],spine[0]],[c*.5-s*k*.45,.75,s*.5+c*k*.45],[0,0],[i/n,(i+1)/n])
    }
  }
  // A tapered limb between two points, with its rings perpendicular to the limb.
  limb(a,b,r,t,n=4,color=0xffffff){
    const T=THREE,A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize();
    const u=dir.clone().cross(Math.abs(dir.x)<.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),v=dir.clone().cross(u);
    const ring=(p,w)=>Array.from({length:n},(_,i)=>{
      const angle=i*2*Math.PI/n;
      return p.clone().addScaledVector(u,w*Math.cos(angle)).addScaledVector(v,w*Math.sin(angle)).toArray()
    });
    const base=ring(A,r),tip=ring(B,t);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      this.face(color,[base[i],base[j],tip[j],tip[i]],this.bark,[[0,.1],[0,.5],[1,.5],[1,.1]])
    }
  }
  // a trunk through points ([x, y, z, radius]), one skin with no seam, its foot flared into roots, the ground's colour climbing it
  trunk(P,n=6,seed=1,flare=.3){
    const K=TREE3D.soil,rings=P.map(([x,y,z,r],k)=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n+k*.16,root=k===0?1+flare*(i%2?.25:1)*(.7+.6*hs(i,seed,64)):k===1?1+flare*(i%2?0:.3):1;
      return [x+r*root*Math.cos(a),y,z+r*root*Math.sin(a)]
    }));
    for(let k=0;k+1<P.length;k++)for(let i=0;i<n;i++){
      const j=(i+1)%n,s=this.pos.length/3,A=rings[k],B=rings[k+1],q=[A[i],A[j],B[j],B[i]];
      this.face(k===0?0xc9bdb2:0xffffff,q,this.bark,[[0,i/n],[0,(i+1)/n],[1,(i+1)/n],[1,i/n]]);
      for(let e=0;e<4;e++){
        const p=P[e<2?k:k+1],l=[q[e][0]-p[0],p[3]*.25,q[e][2]-p[2]],h=Math.hypot(...l)||1;
        this.leafy[s+e]=[0,Math.max(0,Math.min(1,1-q[e][1]/K.climb))];this.turned[s+e]=l.map(v=>v/h)
      }
    }
  }
  // the ground heaped about a foot, and what grows there: all in the ground's own colour
  soil(r=TREE3D.soil.heap,h=TREE3D.soil.high,tufts=4,seed=1){
    const n=7,at=i=>{const a=i*2*Math.PI/n,d=r*(.82+.36*hs(i,seed,65));return [d*Math.cos(a),-.004,d*Math.sin(a)]},s=this.pos.length/3;
    for(let i=0;i<n;i++)this.face(0xffffff,[[0,h*2,0],at(i+1===n?0:i+1),at(i)]);
    for(let i=s;i<this.pos.length/3;i++){this.leafy[i]=[0,1];this.turned[i]=[0,1,0]}
    for(let i=0;i<tufts;i++){
      const a=i*2.4+seed,x=r*.74*Math.cos(a),z=r*.74*Math.sin(a),w=r*.62,k=r*(.75+.5*hs(i,seed,66)),c=Math.cos(a+1.4)*w,q=Math.sin(a+1.4)*w;
      this.card([[x-c,-.004,z-q],[x+c,-.004,z+q],[x+c,k,z+q],[x-c,k,z-q]],TreeArt3D.tiles.tuft,[0xffffff,0xffffff,0xffffff,0xffffff],[0,1,0],[1,1])
    }
  }
}

// Unit-height trees. Their height in the game comes from the same plan as the 2D picture. (form: its own shape (forms') for a tree a
// building stands in: upright, its foot in the building's own roots: crowns3d.js)
class TreeModel3D extends LeafyModel3D{
  constructor(sp,snow,gold=false,coarse=false,form=null){
    super();this.coarse=coarse;this.form=form;this.sp=sp;this.seed=sp.charCodeAt(0)+sp.length;
    const F=PX.flora,leaf=form?.[4]?.leaf||F.LEAVES[gold?'gold':sp==='bogtree'?'bog':sp]||F.LEAVES.oak;
    this.leaf=leaf.map(([r,g,b])=>r<<16|g<<8|b);
    this.snow=snow;
    this.bend=[1,sp==='dead'?0:snow?.035:sp==='palm'?.078:.056,false];
    this.tile=13;
    this.bark=sp==='birch'||sp==='winterbirch'?7:sp==='dead'||sp==='bogtree'?6:5;
    if(!coarse&&!form)this.soil(undefined,undefined,sp==='dead'||sp==='palm'?3:4,this.seed);
    if(sp==='dead'||sp==='winterbirch')this.bare();
    else if(sp==='palm')this.palm();
    else if(sp==='fir'||sp==='spruce')this.conifer(sp);
    else this.broad(sp)
  }
  // whorls of boughs round a dark middle, clear of a man's head, each whorl turned from the last, wide and hanging below, short and lifted at the top
  conifer(sp){
    const fir=sp==='fir',R=fir?.31:.25,n=this.coarse?5:fir?8:9,L=this.leaf,deep=TreeArt3D.tiles.bough;
    this.trunk([[0,-.06,0,.04],[0,.05,0,.033],[0,.9,0,.008]],5,this.seed);
    this.leaf=L.map((_,k)=>L[Math.max(0,Math.min(1,k-2))]);
    const white=this.snow;this.snow=false;
    this.crown(0,.21,0,R*.56,.73,3,this.coarse?5:7,true);
    this.snow=white;this.leaf=L;
    for(let i=0;i<n;i++){
      const f=i/(n-1),reach=R*(1-f)**.85+.035,y=.26+.65*f,k=this.coarse?5:f>.8?4:f>.4?5:6;
      for(let j=0;j<k;j++){
        const h=hs(j,i,67),a=(j+(i%2)/2+.24*(h-.5))*2*Math.PI/k,l=reach*(.86+.28*h),t=Math.min(3,1+Math.round(f*1.6+h*.9));
        this.bough([0,y,0],a,l,[.07*(1-f)+.03,.012+.03*f,-.05*(1-f)+.02*f].map(v=>v*(fir?1:.85)),l*(this.coarse?.62:.5),.035+.05*(1-f),deep,
          white?[0xdfe9f2,0xffffff]:[L[t],L[Math.min(4,t+1)]],white?[L[1],L[3]]:[L[Math.max(0,t-2)],L[Math.max(1,t-1)]])
      }
    }
    // its leader
    for(const a of [0,1.57])this.spray([0,.95,0],[Math.cos(a),.1,Math.sin(a)],.028,.055,0,deep,white?[0xffffff,0xffffff,0xffffff,0xffffff]:[L[2],L[3],L[4],L[3]],[0,1,0],[0,0])
  }
  // a trunk forking into limbs, a mass of leaves on each and one over them all
  broad(sp){
    const F=TreeModel3D.forms,own=this.form,[r,y,count,rise,opt={}]=own||F[sp]||F.oak;
    const thin=sp==='birch'||sp==='poplar',seed=this.seed,h=1-y,lean=own?0:thin?.03:.045,q=(i,j)=>hs(i,seed,j)-.5,wide=opt.trunk||(thin?.036:.05);
    const M=[],arms=[],mid=y+h*.5,top=opt.flat?h*.3:h*(thin?.42:.36);
    M.push([lean,opt.flat?.9:y+h*.6,0,r*(opt.top||.74),top*.92]);
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count+.7*q(i,24),d=r*((opt.out||.52)+.16*q(i,25)),x=lean+Math.cos(a)*d,z=Math.sin(a)*d;
      const w=r*((opt.mass||.47)+.13*q(i,29)),k=opt.flat?h*.2:Math.min(h*.3,w*(thin?1.5:.92));
      const Y=opt.flat?.83+.07*q(i,28)*2:Math.max(y+k*.75,Math.min(1-k,mid+h*rise*((i*3%count)/(count-1)-.62)));
      M.push([x,Y,z,w,k]);arms.push([x,Y,z])
    }
    // (its highest leaf at the tree's height)
    const over=Math.max(...M.map(m=>m[1]+m[4]))-1.0;for(const m of M)m[1]-=over*.9;
    this.trunk([[0,-.06,0,wide*1.06],[.004,.045,0,wide],[lean*.55,y*.6,.008,wide*.78],[lean,y+h*(thin?.5:.3),0,wide*.42]],thin?5:6,seed,sp==='bogtree'?.75:.3);
    if(!thin&&!this.coarse)for(const [i,[x,Y,z]] of arms.entries())if(i<(opt.flat?5:3)){
      const e=lean*.5,b=y*((own?.86:.62)+.1*q(i,30));this.limb([e,b,0],[x*.8,b+(Y-b)*.8,z*.8],wide*.5,wide*.2,3)
    }
    const hang=sp==='willow'||sp==='bogtree',tile=sp==='apple'?['fruit','broad']:sp==='pine'?['needle']:sp==='acacia'?['flat']:thin||sp==='willow'||sp==='ash'?['fine','broad']:['broad','broad2'];
    this.foliage(M,{tile,seed,n:this.coarse?5:opt.n||13,size:(this.coarse?1:TREE3D.spray.size)*(opt.size||1),sides:this.coarse?4:5});
    if(hang)this.strands(sp,M,r,y)
  }
  // what hangs about a crown: a willow's strands, a bog tree's moss
  strands(sp,M,r,y){
    const willow=sp==='willow',n=this.coarse?7:willow?15:8,L=this.leaf;
    for(let i=0;i<n;i++){
      const a=i*2.4,h=hs(i,this.seed,68),m=M[1+i%(M.length-1)],d=willow?r*(.72+.3*h):r*(.4+.45*h),x=Math.cos(a)*d,z=Math.sin(a)*d;
      const top=willow?y+(1-y)*(.55+.17*hs(i,3,69)):m[1]-m[4]*.3,l=willow?(1-y)*(.69+.28*h):.13+.12*h,w=willow?.1:.055,t=a+1.57+.5*(h-.5),c=Math.cos(t)*w,s=Math.sin(t)*w,col=willow?[L[1],L[1],L[3],L[3]]:[0x6d7a52,0x6d7a52,0x8b9668,0x8b9668];
      this.card([[x*1.06-c,top-l,z*1.06-s],[x*1.06+c,top-l,z*1.06+s],[x+c*.8,top,z+s*.8],[x-c*.8,top,z-s*.8]],TreeArt3D.tiles[willow?'strand':'moss'],col,[Math.cos(a),.7,Math.sin(a)],[0,0])
    }
  }
  bare(){
    const birch=this.sp==='winterbirch',w=birch?.036:.05,tone=birch?0xffffff:0xe8ded2,twig=birch?[0x5b4a40,0x5b4a40,0x7a675a,0x7a675a]:[0x6b5d50,0x6b5d50,0x8a7a6a,0x8a7a6a];
    this.trunk([[0,-.06,0,w*1.12],[0,.045,0,w],[.03,.38,.012,w*.74],[.02,.68,-.01,w*.4],[.045,.9,0,w*.12]],5,this.seed);
    const n=this.coarse?4:birch?8:7;
    for(let i=0;i<n;i++){
      const a=i*2.4+.4,h=hs(i,this.seed,70),c=Math.cos(a),s=Math.sin(a),y=(birch?.34:.27)+i*.5/n,k=(1-y)*(birch?.42:.56),at=(u,v,q=0)=>[.02+c*u-s*q,y+v,s*u+c*q];
      const el=at(k*.5,k*(.35+.3*h)),end=at(k*.85,k*(.95+.4*h),k*.12*(h-.5));
      this.limb(at(0,0),el,w*.46,w*.3,3,tone);this.limb(el,end,w*.3,w*.08,3,tone);
      if(this.coarse)continue;
      this.limb(el,at(k*1.05,k*(.5+.3*h),k*.3),w*.2,w*.05,3,tone);
      for(const [p,g] of [[end,a],[at(k*.98,k*(.6+.3*h),k*.24),a+1]]){
        const q=.055,C=Math.cos(g+1.57)*q,S=Math.sin(g+1.57)*q,o=[c*q*.5,s*q*.5];
        this.card([[p[0]-C,p[1]-.02,p[2]-S],[p[0]+C,p[1]-.02,p[2]+S],[p[0]+C+o[0],p[1]+.1,p[2]+S+o[1]],[p[0]-C+o[0],p[1]+.1,p[2]-S+o[1]]],TreeArt3D.tiles.twig,this.snow?twig.map((v,i)=>i>1?0xe8eff5:v):twig,[c,1,s],[0,0])
      }
    }
  }
  palm(){
    const L=this.leaf,own=this.form,top=[own?0:.2,.8,0],wide=own?own[4].trunk:.043,span=own?own[0]:.36,n=this.coarse?8:11,deep=TreeArt3D.tiles.frond;
    this.trunk([[0,-.06,0,wide*1.15],[.004,.05,0,wide],[top[0]*.3,.38,0,wide*.8],[top[0]*.65,.62,0,wide*.7],[top[0],top[1],0,wide*.8]],6,3,.3);
    for(let i=0;i<n;i++){
      const a=i*2.4,h=hs(i,3,71),up=i%3,reach=span+.08*h,rise=[.03,.11,.19][up];
      this.bough([top[0],top[1]-.01,0],a,reach,[0,rise,rise*.75-.03,-.2+rise*1.25-.05*h],.085+.02*h,.035,deep,[L[2],L[Math.min(4,3+(up>1?1:0))]],[L[1],L[2]])
    }
    // its dates, under the fronds
    if(!this.coarse)for(let i=0;i<3;i++){const a=i*2.1+.5,x=top[0]+.045*Math.cos(a),z=.045*Math.sin(a);this.limb([x,top[1]-.075,z],[x,top[1]-.005,z],.021,.011,4,0xc98a3c)}
  }
  // crown radius, its foot's height, how many masses round its middle, how far they rise one over another; flat: an umbrella
  static forms={
    oak:[.43,.26,6,.42],beech:[.36,.25,5,.62],ash:[.38,.34,5,.6,{size:.95}],maple:[.37,.27,5,.46],
    birch:[.25,.3,5,.95,{size:1.12,n:8}],poplar:[.15,.13,5,1.25,{out:.3,mass:.72,top:.72,n:9}],alder:[.32,.25,5,.66],
    apple:[.42,.22,5,.36],willow:[.42,.42,6,.3,{trunk:.058}],bogtree:[.4,.5,6,.3,{trunk:.064}],
    pine:[.32,.54,5,.8,{mass:.44,out:.56,size:1.05}],acacia:[.56,.66,6,.2,{flat:true,out:.62,mass:.4,trunk:.042}]
  }
}

// One instanced draw per visible species and snow cover. Keep the buffers between visits.
class Trees3D{
  constructor(V,scene=V.scene,U=V.veilU){
    this.V=V;this.scene=scene;this.U=U;this.groups=new Map()
  }
  // (the leaves of a building's trees: hidden as it is, not by the veil at their foot)
  static house(V,U=V.veilU){let m=this.houses.get(U||V);if(!m)this.houses.set(U||V,m=new Trees3D(V,null,U).material(false));return m}
  static houses=new WeakMap();
  material(memory=true){
    const V=this.V,U=this.U,known=memory&&U?.known&&V.r?.capabilities.vertexTextures;
    const m=V.veiled(new THREE.MeshLambertMaterial({map:V.tex(TreeArt3D.sheet()),vertexColors:true,alphaTest:.5,side:THREE.DoubleSide}),U,true,true);
    const veil=m.onBeforeCompile;
    m.customProgramCacheKey=()=>known?'forest-map':'forest';
    m.onBeforeCompile=(s,r)=>{
      veil.call(m,s,r);
      const limits=WORLD3D.known;
      // Sample the veil at the trunk, even when a tall crown reaches into unexplored land. There a tree darkens and thins leaf by leaf
      // (a grid of holes on the screen read as a checkerboard).
      s.vertexShader='attribute float cover; attribute vec2 leafy; attribute vec3 soil; varying float vCover; varying vec4 vSoil; varying vec3 vLeaf;\n'+
        (known?'uniform sampler2D known; uniform vec4 knownR;\n':'')+
        s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCover=cover;vSoil=vec4(soil,leafy.y);vLeaf=(instanceMatrix*vec4(position,0.)).xyz;'+
          (known?'vec3 root=instanceMatrix[3].xyz;vCover*=1.-smoothstep('+limits[0]+','+limits[1]+',texture2D(known,(vec2(root.x,root.z-root.y)-knownR.xy)/knownR.zw).r);':''));
      s.fragmentShader='varying float vCover; varying vec4 vSoil; varying vec3 vLeaf;\n'+DITHER_GLSL+s.fragmentShader.replace('#include <color_fragment>',
        'float grain_=diffuseColor.g;\n#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vSoil.rgb*(.62+.42*grain_),vSoil.a);\ndiffuseColor.rgb*=.25+.75*vCover;').replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(vCover<1. && vCover<=dith(floor(vLeaf.xy*1.3)+17.*floor(vLeaf.z*1.3)))discard;')
    };
    return Wind3D.thin(Wind3D.of(V).material(m))
  }
  begin(){for(const group of this.groups.values())group.n=0}
  // (land: the ground's colour round its foot, a Color: Ground3D.land; none: its climate's)
  add(tree,x,y,up,height,cover=1,coarse=false,land=Trees3D.land(tree)){
    const {sp,v,snow}=tree;
    const kind=sp==='bbirch'?'winterbirch':sp,gold=kind==='maple'&&v%2===1||kind==='birch'&&v===4;
    const key=kind+(gold?'+':'')+(snow?'*':'')+(coarse&&kind!=='palm'?':far':'');
    let group=this.groups.get(key);
    if(!group){
      group={geo:new TreeModel3D(kind,snow,gold,coarse).geometry(),n:0};
      this.groups.set(key,group)
    }
    const T=THREE,i=group.n++;
    let m=group.mesh;
    if(!m||i===m.instanceMatrix.count){
      const cap=m?2*i:16;
      const next=new T.InstancedMesh(group.geo,this.mat||(this.mat=this.material()),cap);
      const alpha=new T.InstancedBufferAttribute(new Float32Array(cap),1),soil=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
      next.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
      if(m){
        next.instanceMatrix.array.set(m.instanceMatrix.array);next.instanceColor.array.set(m.instanceColor.array);
        alpha.array.set(group.geo.attributes.cover.array);soil.array.set(group.geo.attributes.soil.array);
        this.scene.remove(m);m.dispose();group.geo.dispose()
      }
      group.geo.setAttribute('cover',alpha);group.geo.setAttribute('soil',soil);
      next.customDepthMaterial=this.V.wind.depth;
      next.castShadow=next.receiveShadow=true;stopsAsTree(next);
      m=group.mesh=next;this.scene.add(m)
    }
    const seed=(v||0)*13,x2=Math.round(x*2),y2=Math.round(y*2);
    const K=WORLD3D.tall,a=hs(x2,y2,seed+401)*Math.PI*2,s=height*(.9+.16*hs(x2,y2,seed+402)),h=s*K.tree;
    const w=s*K.crown*(.9+.21*hs(x2,y2,seed+403)),q=.83+.37*hs(x2,y2,seed+404),warm=(hs(x2,y2,seed+405)-.5)*(tree.snow?TREE3D.soil.white:1);
    const mat=this.matrix||(this.matrix=new T.Matrix4()),scale=this.scale||(this.scale=new T.Vector3());
    mat.makeRotationY(a).scale(scale.set(w,h,w*(.86+.25*hs(x2,y2,seed+406)))).setPosition(x,up,y);
    m.setMatrixAt(i,mat);
    // (its leaves a little toward the ground's own hue, so a wood goes with its land, and over a biome's edge by degrees)
    const mean=(land.r+land.g+land.b)/3||1,G=TREE3D.soil.hue*(tree.snow?TREE3D.soil.white:1),hue=c=>1+G*Math.max(-.6,Math.min(.6,c/mean-1));
    m.instanceColor.setXYZ(i,q*(1+warm*.47)*hue(land.r),q*hue(land.g),q*(1-warm*.42)*hue(land.b));
    group.geo.attributes.soil.setXYZ(i,land.r,land.g,land.b);
    group.geo.attributes.cover.setX(i,cover)
  }
  end(){
    for(const {mesh:m,n} of this.groups.values()){
      m.visible=n>0;m.count=n;
      if(!n)continue;
      for(const a of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.cover,m.geometry.attributes.soil]){
        a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
      }
      cullBy(m)
    }
  }
  static land({sp,snow}){
    const k=snow?'frost':sp==='palm'||sp==='acacia'?'desert':sp==='bogtree'?'swamp':'grass';
    return (this.lands??={})[k]??=new THREE.Color(TREE3D.land[k])
  }
}
