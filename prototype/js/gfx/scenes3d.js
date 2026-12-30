'use strict';
/* The 3D views with a scene of their own, not the map's: the lists' arena (Arena3D) and a fight on a field of its own (Field3D) */
// (a scene of its own on the view's canvas (a field): its background, camera, the day's light and sun, and a veil of its
//  own (its sheets made by its owner; neutral until then))
function ownScene(o,V,bg){const T=THREE,L=WORLD3D.light,sc=o.scene=new T.Scene();o.V=V;sc.background=new T.Color(bg);o.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
  o.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);o.sun=new T.DirectionalLight(L.sun,L.sunI);o.sun.castShadow=World3D.shadows();o.sun.shadow.bias=-.0004;o.sun.shadow.normalBias=.4;sc.add(o.hemi,o.sun,o.sun.target);
  o.light=new T.Color(1,1,1);o.shade=new T.Color(1,1,1).multiplyScalar(View3D.shade0());o.va=mkcv(1,1);o.vg=mkcv(1,1);o.U={veilA:{value:V.raw(o.va)},veilG:{value:V.raw(o.vg)},veilR:{value:new T.Vector4(0,0,1,1)},veilUp:{value:1},...lampU(o.light,o.shade)};return sc}
// (a veil's two sheets (Veil3D's way) over box (x, y, w, h) at r px a unit: draw() onto each, on black and on mid grey)
function veilOver(o,x,y,w,h,r,draw){const W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r)),was=ctx,U=o.U;
  for(const [cv,base,u] of [[o.va,'#000',U.veilA],[o.vg,'#808080',U.veilG]]){if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;u.value.dispose();u.value=o.V.raw(cv)}
    const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;try{draw()}catch(e){}finally{ctx=was}u.value.needsUpdate=true}
  U.veilR.value.set(x,y,w,h)}
/* The lists' arena (gfx/tourney.js TourneyArena) as it stands (the owner, 2026-12-15: "caves map or arena should be in 3d"): its
   sand a plane; the wall round its ring and its corner posts solid; its stands in steps behind the far wall (a tread deep and a
   riser high to a row of the painted stands) and, the same stands turned, behind each end wall, meeting at the corners; its
   gatehouse its model (modelMesh); the lord's pavilion a canopy on four posts over it; its crowd cards, a card a seat, on the
   treads (the near side's on the sand, their backs to you), their arms raised on their sheet as the 2D raises them
   (TourneyCrowd.draw, pace times a second); its flags stood with the men (Field3D figures).
   A point of it shows the px of the picture the 2D paints there (a point (x, up, z) the px (x, z - up) of the bare picture:
   TourneyArena stood), so facing north its sand, wall and far stands are the 2D picture; the end stands are the far stands' own
   px, turned. ARENA3D: tread, a step's depth (px; its riser the rest of a painted row, TOURNEY_ARENA.tier); wall, near: the far
   and end walls' height and the near wall's; post: the corner posts' [far, near]; canopy: the pavilion's depth; pace: the
   crowd's arms drawn this many times a second; shade: the stands' and the crowd's share of their light (the 2D lays a shade over
   all but the ring: render.js fieldEdges) */
const ARENA3D={tread:7,wall:10,near:9,post:[14,12],canopy:14,pace:10,shade:.72};
class Arena3D{
  constructor(F){this.F=F;this.parts=[];this.a=null;this.t=-1}
  // (how many steps its stands have: as many as the picture has rows of them painted, and room beside the ring)
  static tiers(A){const [MX,MY]=TOURNEY_ARENA.margin;return Math.max(1,Math.min(Math.floor(MX/ARENA3D.tread),Math.floor((A.top-25+MY)/TOURNEY_ARENA.tier)+1))}
  // (step k's height: the wall's and the first row's bench over it, then a riser a step; -1: the wall's own)
  static rise(k){return k<0?ARENA3D.wall:ARENA3D.wall+2+(TOURNEY_ARENA.tier-ARENA3D.tread)*k}
  /* its solid parts as one mesh's {pos, uv, col, idx}: each corner [x, up, z], its light (col: the stands' shaded), its px of the sheet (W wide, Hs high: the bare picture,
     the pavilion dy rows under its place) by the rule, or as its face says */
  static solid(A,Hs,dy){const K=ARENA3D,[MX,MY]=TOURNEY_ARENA.margin,d=K.tread,W=BW+2*MX,top=A.top,bot=A.bot,zf=top-6,zw=top-4,zn=bot+15,zs=bot+12,n=Arena3D.tiers(A),h=Arena3D.rise,P=[],U=[],C=[],I=[];let lit=1;
    const quad=(c,at)=>{const i=P.length/3;c.forEach((p,j)=>{P.push(p[0],p[1],p[2]);C.push(lit,lit,lit);const [x,row]=at(p[0],p[1],p[2],j);U.push((x+MX)/W,1-(row+MY)/Hs)});I.push(i,i+1,i+2,i,i+2,i+3)};
    const rule=(x,u,z)=>[x,z-u],dark=()=>[BW/2+.5,top-31.5];// (dark: the benches' shade, a px of a tread where no one sits)
    // (a box on the sand: its top and its south face by the rule, its north face as its south, its sides as side says (else their edge's px))
    const box=(x0,x1,z0,z1,H,side=(x,u)=>[x===x0?x0+.5:x1-.5,z1-u])=>{quad([[x0,H,z0],[x1,H,z0],[x1,H,z1],[x0,H,z1]],rule);
      for(const z of [z1,z0])quad([[x0,H,z],[x1,H,z],[x1,0,z],[x0,0,z]],(x,u)=>[x,z1-u]);for(const x of [x0,x1])quad([[x,H,z0],[x,H,z1],[x,0,z1],[x,0,z0]],side)};
    quad([[-d*n,0,zf-d*n],[BW+d*n,0,zf-d*n],[BW+d*n,0,BH+MY],[-d*n,0,BH+MY]],rule);
    // (the walls: the far one's face on the ring, the near one's back to you, the ends' inner faces the far wall's own face; the posts)
    box(6,BW-6,zf,zw,K.wall);box(6,BW-6,bot+13,zn,K.near);box(0,6,zf,zn,K.wall,(x,u,z)=>[8+z-zf,zw-u]);box(BW-6,BW,zf,zn,K.wall,(x,u,z)=>[BW-8-(z-zf),zw-u]);
    for(const x of [-2,BW-8]){box(x,x+10,top-8,zw,K.post[0]);box(x,x+10,zs,bot+16,K.post[1])}
    // (the stands: step k its riser and its tread, the far side's by the rule, the ends' the far side's turned (wt, et: along the
    //  stand its x, into it its depth), cut at the corners where they meet; their south ends and their backs in the benches' shade)
    const wt=(x,u,z)=>[1-MX+zs-z,zf+x-u],et=(x,u,z)=>[BW+MX-1-(zs-z),zf-(x-BW)-u];lit=K.shade;
    for(let k=0;k<n;k++){const a=-d*k,b=BW+d*k,zk=zf-d*k,lo=h(k-1),hi=h(k);
      quad([[a,hi,zk],[b,hi,zk],[b,lo,zk],[a,lo,zk]],rule);quad([[a-d,hi,zk-d],[b+d,hi,zk-d],[b,hi,zk],[a,hi,zk]],rule);
      for(const [x,o,at] of [[a,-d,wt],[b,d,et]]){quad([[x,hi,zk],[x,hi,zs],[x,lo,zs],[x,lo,zk]],at);quad([[x+o,hi,zk-d],[x,hi,zk],[x,hi,zs],[x+o,hi,zs]],at);quad([[x+o,hi,zs],[x,hi,zs],[x,0,zs],[x+o,0,zs]],dark)}}
    const x0=-d*n,x1=BW+d*n,z0=zf-d*n,H=h(n-1);quad([[x0,H,z0],[x1,H,z0],[x1,0,z0],[x0,0,z0]],dark);for(const x of [x0,x1])quad([[x,H,z0],[x,H,zs],[x,0,zs],[x,0,z0]],dark);
    // (the pavilion: its front posts on the third step where the picture foots them, its awning over them and back, its scalloped
    //  edge and its finial; a post's px by its height under the awning)
    const T=A.tent,c=K.canopy,Ht=h(2)+T.post,zp=T.y+8+T.post+h(2),post=T.y+dy+8+Ht;lit=1;
    quad([[T.x,Ht,zp-c],[T.x+T.w,Ht,zp-c],[T.x+T.w,Ht,zp],[T.x,Ht,zp]],(x,u,z)=>[x,T.y+dy+8*(z-zp+c)/c]);quad([[T.x,Ht,zp],[T.x+T.w,Ht,zp],[T.x+T.w,Ht-1,zp],[T.x,Ht-1,zp]],(x,u)=>[x,post-u]);
    quad([[T.x+T.w/2-1,Ht+3,zp],[T.x+T.w/2+1,Ht+3,zp],[T.x+T.w/2+1,Ht,zp],[T.x+T.w/2-1,Ht,zp]],(x,u)=>[x,T.y+dy+Ht-u]);
    for(const x of [T.x+2,T.x+T.w-4])for(const z of [zp,zp-c+2]){const f=h(Math.floor((zf-z)/d)),col=(X,u,Z,j)=>[x+(j%3?2:0),post-u];
      for(const [p,q] of [[[x,z],[x+2,z]],[[x+2,z],[x+2,z-2]],[[x+2,z-2],[x,z-2]],[[x,z-2],[x,z]]])quad([[p[0],Ht,p[1]],[q[0],Ht,q[1]],[q[0],f,q[1]],[p[0],f,p[1]]],col)}
    return{pos:P,uv:U,col:C,idx:I}}
  // (its crowd, each [x, up, z, seat]: the far rows on their steps, inside the corners' cut; the same rows turned on the end
  //  stands; the near rows on the sand. The 2D's rows beside the ring, painted flat there, are the end stands' here)
  static crowd(A){const [MX]=TOURNEY_ARENA.margin,d=ARENA3D.tread,top=A.top,zf=top-6,zs=A.bot+12,n=Arena3D.tiers(A),out=[];
    for(const s of A.seats||[]){const x=s.x+2.5;if(s.f<0){if(x>-d*n&&x<BW+d*n)out.push([x,0,s.y+7,s]);continue}
      const k=(top-25-s.y)/TOURNEY_ARENA.tier;if(k<0||k>=n||k%1)continue;const a=d*k,H=Arena3D.rise(k),zk=zf-a,w=x-(1-MX),e=BW+MX-1-x;
      if(x>-a&&x<BW+a)out.push([x,H,zk-1,s]);if(w>=2&&w<zs-zk)out.push([-a-1,H,zs-w,s]);if(e>=2&&e<zs-zk)out.push([BW+a+1,H,zs-e,s])}
    return out}
  drop(){const sc=this.F.scene;for(const m of this.parts){sc.remove(m);dropMesh(m)}if(this.cards){sc.remove(this.cards.mesh);this.cards.mesh.geometry.dispose();this.cards.mesh.material.dispose();this.cards.tex.dispose();this.cards=null}this.parts=[];this.a=null}
  // (arena A made: its solid on the bare picture, what lies flat on its sand read by the same material (View3D laid, low); its
  //  gatehouse where the 2D draws it, its crowd on a sheet of its own)
  make(A){this.drop();this.a=A;const T=THREE,F=this.F,V=F.V,S=A.stood(),{pos,uv,col,idx}=Arena3D.solid(A,S.bare.height,S.dy),g=new T.BufferGeometry(),k=ARENA3D.shade;
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,V.laid(new T.MeshLambertMaterial({map:V.tex(S.bare),side:T.DoubleSide,alphaTest:.5,vertexColors:true}),F.U,F.laid,true));m.castShadow=m.receiveShadow=true;this.parts.push(stopsLight(m));
    let gate=null;try{const M=PX.buildingModel({culture:A.o.culture,type:'gatehouse',seed:A.o.seed,env:A.o.climate});gate=modelMesh(V,M,Math.round(BW/2-M.img.width/2),A.top-4-TourneyArena.footOf(M.img),M.img.width,F.U)}catch(e){console.warn('3D arena: gate',e)}
    if(gate)this.parts.push(gate);for(const o of this.parts)F.scene.add(o);
    const [MX,MY]=TOURNEY_ARENA.margin,W=S.folk.width,H=S.folk.height,C=this.cards=new Cards3D(V,V.tex(this.fcv=mkcv(W,H)),{scene:F.scene,U:F.U,light:this.light=new T.Color(k,k,k)});this.folk=S.folk;this.t=-1;C.begin();
    for(const [x,up,z,s] of Arena3D.crowd(A))C.put(x,up,z,-2.5,2.5,0,9,(s.x+MX)/W,(s.x+MX+5)/W,1-(s.y+7+MY)/H,1-(s.y-2+MY)/H);
    C.end()}
  // (a frame of it: its crowd watching the bout, and its arms on its sheet again when their pace comes round)
  tick(){const A=this.a;if(!A||!this.cards)return;const now=performance.now()/1000,q=Math.floor(now*ARENA3D.pace);A.crowd.watch(now);this.light.copy(this.F.light).multiplyScalar(ARENA3D.shade);if(q===this.t)return;this.t=q;
    const [MX,MY]=TOURNEY_ARENA.margin,c=this.fcv,g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.drawImage(this.folk,0,0);
    g.translate(MX,MY);A.crowd.draw(g,-MX,-MY,BW+MX,BH+MY,now);this.cards.tex.needsUpdate=true}
  // (its flags, each a model (gfx/flags3d.js): the banners on the sand at the far wall's foot, the pennants on its top)
  flags(F,t){const A=this.a;if(!A)return;const N=BANNER,G=t.units.flags;
    for(const f of A.flags||[]){const up=f.b.k==='pennant'?ARENA3D.wall:0,z=up?f.y+up:f.y+2;G.plant(f.b,N,N.foot-N.top,f.x,F.up(f.x,z)+up,z,f.i)}}
}

/* A fight on a field of its own (not on the map: render.js drawBattle) in 3D, on the view's canvas at the map's turn.
   Its ground (fieldBase, fieldEdges) a plane kept while it does not change; what lies flat on it (fieldFlat: its water, the fallen,
   the rings, lines and zones) a sheet over the camera's view and round it, made each frame and read by the ground's own material
   (View3D laid: the ground drawn once; it was a second plane over it); its men, mounts and obstacles stood
   on their feet (battleEnts, drawFieldEnt); its fog of war its veil (fogDraw). The camera's view widened for them (CAM_WIDE:
   battle/camera.js). A unit a field px; a field of its own is flat (fieldLift 0) */
/* (the hills of a field of its own as they stand (the owner, 2026-12-15, of what was left flat: "do those remaining not done"):
   the ground's height over the field, px, on a grid of hill.step px. A terrace's level (battle/terrain.js B.terrain.lvl, a cell's)
   read between its cells' middles as the ground's painter reads it (engine/ground.js: a terrace's edge where that is half a
   level), each level hill.up px, its rise hill.foot of a level wide outside the painted edge: the painted top is the top, the
   painted bank its slope. A cliff (B.terrain.wall: an edge no one steps over) is sheer (the owner, 2026-12-15: "enhance still
   rough things": it was a slope as any bank): its rise hill.sheer of a level, within one step of the grid, and that face in rock
   of its own (cliffs, cliffRock), the painted face left at its foot. None on a flat field, in a cave or in the lists) */
// (a cliff's rock, a level of it a row of the picture: the field's climate's rock (engine/ground.js PX.GROUND_PAL), a bright rim, a
//  dark foot, cracks down it)
function cliffRock(clim){const [W,H]=WORLD3D.hill.rock,P=PX.GROUND_PAL[clim]||PX.GROUND_PAL.grass,C=(P.rock||PX.GROUND_PAL.grass.rock).c;
  return mkc(W,H,g=>{for(let x=0;x<W;x++){const crack=hash(x,3,71)<.14;for(let y=0;y<H;y++){const h=hash(x>>2,(y+1)>>2,72);g.fillStyle=y===0?C[0]:y===H-1?C[4]:crack&&hash(x,y>>1,73)<.8?C[3]:y===1?C[1]:C[h<.35?1:h<.85?2:3];g.fillRect(x,y,1,1)}}})}
class FieldHills{
  static of(T){return T&&T.lvl&&T.lvl.some(v=>v>0)?new FieldHills(T):null}
  constructor(T){const s=this.s=WORLD3D.hill.step,nx=this.nx=Math.ceil(BW/s)+1,ny=this.ny=Math.ceil(BH/s)+1,H=this.H=new Float32Array(nx*ny),S=this.S=T.wall?new Uint8Array(nx*ny):null;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=Math.min(BW,i*s),y=Math.min(BH,j*s);H[j*nx+i]=FieldHills.over(T,x,y);if(S)S[j*nx+i]=FieldHills.sheer(T,x,y)?1:0}}
  // (is a field point beside a cliff: an edge between the four cells it is read from that one of them may not step over)
  static sheer(T,x,y){const W=T.wall;if(!W)return false;const C=T.C,R=T.R,i=Math.floor(x/T.cs-.5),j=Math.floor(y/T.cs-.5),w=(i,j)=>i<0||j<0||i>=C||j>=R?0:W[j*C+i];
    return !!(w(i,j)&1||w(i+1,j)&4||w(i,j+1)&1||w(i+1,j+1)&4||w(i,j)&2||w(i,j+1)&8||w(i+1,j)&2||w(i+1,j+1)&8)}
  // (the height at a field point by the terrain's levels)
  static over(T,x,y){const K=WORLD3D.hill,C=T.C,R=T.R,L=T.lvl,u=x/T.cs-.5,v=y/T.cs-.5,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,F=FieldHills.sheer(T,x,y)?K.sheer:K.foot,
      c=(i,j)=>L[Math.min(R-1,Math.max(0,j))*C+Math.min(C-1,Math.max(0,i))],a=c(i,j),b=c(i+1,j),d=c(i,j+1),e=c(i+1,j+1),h=a+(b-a)*fu+(d-a)*fv+(a-b-d+e)*fu*fv;
    let up=0;for(let l=1;l<h+.5+F;l++)up+=Math.min(1,Math.max(0,(h-(l-.5-F))/F));return up*K.up}
  // (the height at a field point, between the grid's)
  at(x,y){const s=this.s,nx=this.nx,H=this.H,u=Math.min(nx-1.001,Math.max(0,x/s)),v=Math.min(this.ny-1.001,Math.max(0,y/s)),i=u|0,j=v|0,fu=u-i,fv=v-j,o=j*nx+i;
    return H[o]*(1-fu)*(1-fv)+H[o+1]*fu*(1-fv)+H[o+nx]*(1-fu)*fv+H[o+nx+1]*fu*fv}
  // (the ground's mesh: the grid's points at their heights, the field's picture by their place)
  geometry(){const T=THREE,{nx,ny,s,H}=this,pos=new Float32Array(nx*ny*3),uv=new Float32Array(nx*ny*2),idx=new Uint32Array((nx-1)*(ny-1)*6);let k=0;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=j*nx+i,x=Math.min(BW,i*s),y=Math.min(BH,j*s);pos[o*3]=x;pos[o*3+1]=H[o];pos[o*3+2]=y;uv[o*2]=x/BW;uv[o*2+1]=1-y/BH}
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=j*nx+i;idx[k++]=o;idx[k++]=o+nx;idx[k++]=o+1;idx[k++]=o+1;idx[k++]=o+nx;idx[k++]=o+nx+1}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();return g}
  // (its cliffs' faces: the grid's squares beside a cliff that drop half a level or more, each triangle its own, the rock across
  //  it by the way it runs and up it by its height; null with none)
  cliffs(){const {nx,ny,s,H,S}=this;if(!S)return null;const T=THREE,K=WORLD3D.hill,RW=K.rock[0],pos=[],uv=[];
    const tri=(...Q)=>{const [a,b,c]=Q,nxz=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])],along=Math.abs(nxz[0])>Math.abs(nxz[1])?2:0;
      for(const q of Q){pos.push(q[0],q[1],q[2]);uv.push(q[along]/RW,q[1]/K.up)}};
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=j*nx+i,O=[o,o+1,o+nx,o+nx+1];if(!O.some(k=>S[k]))continue;const h=O.map(k=>H[k]);if(Math.max(...h)-Math.min(...h)<K.up/2)continue;
      const [a,b,c,d]=O.map((k,n)=>[Math.min(BW,(i+(n&1))*s),H[k],Math.min(BH,(j+(n>>1))*s)]);tri(a,c,b);tri(b,c,d)}
    if(!pos.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
}
class Field3D{
  constructor(V){const T=THREE,sc=ownScene(this,V,0x07090e);this.tape=new Tape();this.tape.k=WORLD3D.fine;this.key=null;this.on=false;
    this.tape.hero=new Hero3D(V,sc,this.U,(x,y)=>this.up(x,y));
    this.tape.units=new Units3D(V,sc,this.U,(x,y)=>this.up(x,y),this.cam);
    this.trees=new Trees3D(V,sc,this.U);this.fires=new Fire3D(V,sc,this.U);// (an interior's fires burning: gfx/fire3d.js)
    this.men=new Sheet3D(V,'fmen',{scene:sc,U:this.U,light:this.light,cast:true});this.waters=new Sheet3D(V,'fwaters',{scene:sc,U:this.U,light:this.light,soft:true});this.men.models=[this.tape.units];this.lists=new Arena3D(this);this.fcv=mkcv(1,1);this.ftex=V.tex(this.fcv);
    // (what lies flat: its sheet and its box (x, z, w, h), read by the ground's own material and the lists': View3D laid)
    this.laid={laidMap:{value:this.ftex},laidR:{value:new T.Vector4(0,0,1,1)}};
    const g=this.plane=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));g.setIndex([0,2,1,1,2,3]);
    this.ground=stopsAsLand(new T.Mesh(g,V.laid(new T.MeshLambertMaterial({map:null}),this.U,this.laid)));this.ground.receiveShadow=true;sc.add(this.ground);this.hills=null}
  // (the ground's shape: its hills' grid (FieldHills), or the flat plane)
  rise(H){const G=this.ground;if(this.hills)G.geometry.dispose();this.hills=H;G.geometry=H?H.geometry():this.plane;G.castShadow=!!H;
    if(this.cliff){this.scene.remove(this.cliff);dropMesh(this.cliff);this.cliff=null}const cg=H&&H.cliffs();if(!cg)return;
    const T=THREE,tx=this.V.tex(cliffRock(B.env&&B.env.c));tx.wrapS=tx.wrapT=T.RepeatWrapping;
    this.cliff=new T.Mesh(cg,this.V.veiled(new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),this.U));this.cliff.receiveShadow=true;this.scene.add(stopsAsLand(this.cliff))}
  // (the ground's height at a field point, px)
  up(x,y){return this.hills?this.hills.at(x,y):0}
  get upF(){return this.upG||(this.upG=(x,y)=>this.up(x,y))}
  // (a plane's corners over box (x, y, w, h))
  lay(m,x,y,w,h){const a=m.geometry.attributes.position;a.array.set([x,0,y,x+w,0,y,x,0,y+h,x+w,0,y+h]);a.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeVertexNormals()}
  // (the field's ground, made again when it changes: the whole field drawn as drawBattle draws it, its edges dimmed; the lists'
  //  arena as it stands (Arena3D) and no picture of it)
  base(){const L=fieldGroundLayer(),t=fieldTop(),b=fieldBot(),key=[L,BW,BH,t,b,B.obs,L&&L.pic,B.terrain];if(this.key&&key.every((v,i)=>v===this.key[i]))return;this.key=key;
    // (an open field's fog and night read at the ground under each point (the owner, 2026-12-15: "enhance still rough things": a
    //  hilltop's was read its height north of it); a cave's and the lists' as before, up their pictures)
    this.U.veilUp.value=B.interior||L instanceof TourneyArena?1:0;
    if(L instanceof TourneyArena&&L.pic){this.relief(null);this.ground.visible=false;if(this.props){this.scene.remove(this.props);dropMesh(this.props);this.props=null}this.art=null;this.rise(null);this.lists.make(L);return}
    this.lists.drop();this.art=[L,B.arena].find(a=>a instanceof InteriorArt)||null;this.rise(B.interior?null:FieldHills.of(B.terrain));
    const r=Math.min(2,WORLD3D.fieldTex/Math.max(BW,BH)),c=mkcv(Math.ceil(BW*r),Math.ceil(BH*r)),g=c.getContext('2d'),was=ctx;g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,0,0);
    CAM_WIDE={x:0,y:0,w:BW,h:BH,z:r};ctx=g;
    if(this.art)this.art.bare=true;
    try{
      fieldBase();
      if(this.props){this.scene.remove(this.props);dropMesh(this.props)}
      const batch=new PropBatch3D();
      // (what stands on a cave's floor taken off its picture, the last painted first: its chests models, the rest stood in things)
      const S=this.art?this.art.stood:[];for(let i=S.length-1;i>=0;i--)g.drawImage(S[i].under,S[i].x0,S[i].y0);
      for(const {x,y} of L?.chests||[])batch.chest(x,y);
      // (a keep's hall: its tables, seats, barrels, barricade, hearths and banners, each a model: gfx/hall.js)
      for(const f of B.interior?.stands?.()||[])Hall3D.add(batch,{...f,up:this.up(f.x,f.y)});
      for(const o of B.obs||[])if(o.kind==='rock'&&o.r>0)batch.rock(o.x,o.y,this.up(o.x,o.y),2*o.r,1.4*o.r,B.env.c);
      this.props=batch.mesh(this.V,this.U);if(this.props)this.scene.add(this.props)
      fieldEdges()
    }finally{ctx=was;CAM_WIDE=null;if(this.art)this.art.bare=false}
    const m=this.ground.material;if(m.map)m.map.dispose();m.map=this.V.tex(c);m.needsUpdate=true;if(!this.hills)this.lay(this.ground,0,0,BW,BH);this.ground.visible=true;this.relief(B.interior,this.art)}
  /* (a cave's or cellar's rock (battle/interior.js InteriorLayout d at least 1) as it stands (the owner, 2026-12-15: "caves map or
     arena should be in 3d"), over the field's ground laid flat: on a grid of caveStep px, its top WORLD3D.cave.high px over the
     floor and a face down every side of it that meets the floor, in the rock's own shades (InteriorArt rockPics: the top's square
     laid again and again, the face's strip round every wall). Cut away where it would hide the floor: a px of it is not drawn when
     the camera's ray through it comes down on the floor (cut: the floor's cells), so the walls across the cave from you stand
     whole and those on your side never hide a man, at any turn. A spur or a pillar stands whole all the same (the owner, 2026-12-15,
     of what was left: "do those remaining"): rock with floor within cave.thin px of it on your side is no wall of your side. None
     outside a cave: the flat ground alone) */
  relief(L,art){const sc=this.scene;for(const m of this.rock||[]){sc.remove(m);dropMesh(m)}if(this.cutU)this.cutU.cut.value.dispose();this.rock=this.cutU=null;if(!L||!art)return;
    const T=THREE,V=this.V,K=WORLD3D.cave,R=Field3D.rock(L),P=art.rockPics(K.high,K.tile),px=new Uint8Array(R.nx*R.ny*4);for(let i=0;i<R.cut.length;i++)px[i*4]=R.cut[i]?0:255;
    const cut=new T.DataTexture(px,R.nx,R.ny);cut.needsUpdate=true;const U=this.cutU={cut:{value:cut},look:{value:new T.Vector3(0,-1,-1)},cutR:{value:new T.Vector2(R.nx*WORLD3D.caveStep,R.ny*WORLD3D.caveStep)}};
    this.rock=[[R.top,P.top],[R.face,P.face]].map(([M,c])=>{const g=new T.BufferGeometry(),tex=V.tex(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;
      g.setAttribute('position',new T.Float32BufferAttribute(M.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(M.uv,2));g.setIndex(M.idx);g.computeVertexNormals();
      const m=V.veiled(new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}),this.U),vb=m.onBeforeCompile;
      m.onBeforeCompile=sh=>{vb(sh);Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vCut;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvCut=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='uniform sampler2D cut;uniform vec3 look;uniform vec2 cutR;varying vec3 vCut;\n'+sh.fragmentShader.replace('#include <map_fragment>','{vec2 d_=normalize(look.xz),g_=vCut.xz-look.xz*(vCut.y/look.y)+d_*.6;if(vCut.y>.01&&g_.x>0.&&g_.y>0.&&g_.x<cutR.x&&g_.y<cutR.y&&texture2D(cut,g_/cutR).r>.5){bool thin_=false;'+
          'for(int i_=1;i_<='+Math.ceil(K.thin/WORLD3D.caveStep)+';i_++){vec2 q_=vCut.xz-d_*(float(i_)*'+WORLD3D.caveStep.toFixed(1)+'+.6);if(q_.x>0.&&q_.y>0.&&q_.x<cutR.x&&q_.y<cutR.y&&texture2D(cut,q_/cutR).r>.5){thin_=true;break;}}if(!thin_)discard;}}\n#include <map_fragment>')};
      m.customProgramCacheKey=()=>'cave';const mesh=stopsLight(new T.Mesh(g,m));mesh.receiveShadow=true;sc.add(mesh);return mesh})}
  /* (the rock's cells (cut: 1 rock, a cell caveStep px; nx by ny of them) and its two meshes' {pos, uv, idx}: top, a row's run of
     rock cells a quad at the cave's height, its px by its place; face, a quad down each side of a rock cell that meets the floor
     or the field's edge, its strip's px by its place along the wall (x + z) and its height) */
  static rock(L){const s=WORLD3D.caveStep,K=WORLD3D.cave,H=K.high,n=K.tile,nx=Math.ceil(BW/s),ny=Math.ceil(BH/s),cut=new Uint8Array(nx*ny),X=i=>Math.min(BW,i*s),Y=j=>Math.min(BH,j*s);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)cut[j*nx+i]=L.d(i*s+s/2,j*s+s/2)>=1?1:0;
    const rk=(i,j)=>i>=0&&j>=0&&i<nx&&j<ny&&cut[j*nx+i]===1,top={pos:[],uv:[],idx:[]},face={pos:[],uv:[],idx:[]};
    const quad=(M,c)=>{const i=M.pos.length/3;for(const [x,u,z,a,b] of c){M.pos.push(x,u,z);M.uv.push(a,b)}M.idx.push(i,i+1,i+2,i,i+2,i+3)};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(!rk(i,j))continue;const x0=X(i),x1=X(i+1),z0=Y(j),z1=Y(j+1);
      if(!rk(i-1,j)){let e=i;while(rk(e+1,j))e++;const xe=X(e+1);quad(top,[[x0,H,z0,x0/n,-z0/n],[xe,H,z0,xe/n,-z0/n],[xe,H,z1,xe/n,-z1/n],[x0,H,z1,x0/n,-z1/n]])}
      for(const [di,dj,a,b] of [[0,1,[x0,z1],[x1,z1]],[0,-1,[x1,z0],[x0,z0]],[1,0,[x1,z1],[x1,z0]],[-1,0,[x0,z0],[x0,z1]]]){if(rk(i+di,j+dj))continue;
        const ua=(a[0]+a[1])/n,ub=(b[0]+b[1])/n;quad(face,[[a[0],H,a[1],ua,1],[b[0],H,b[1],ub,1],[b[0],0,b[1],ub,0],[a[0],0,a[1],ua,0]])}}
    return{cut,nx,ny,top,face}}
  /* (the field under the hour's light (the owner, 2026-12-16: "Fix all not done": it kept the fixed sun): the sun and the moon as
     on the map (view3d.js sky), its night light.night.field as deep. A cave or a cellar (B.interior) has no sun: an even light
     (light.cave of the day's on level ground), and its fires (B.lights) its lamps, as far as each shows who stands by it, which
     its rock stops (View3D stops). light.real off: the fixed light, as before) */
  lit(o,Cz,V){const W=this.V,L=WORLD3D.light,Q=L.lamps,cave=!!B.interior&&L.real,dk=typeof darkness==='function'?darkness():0,out=this.lampQ||(this.lampQ=[]);out.length=0;
    if(cave||!L.real){const k=cave?L.cave:1,S=this.sun;S.userData.way=null;S.userData.off=cave;S.intensity=cave?0:L.sunI;S.color.setHex(L.sun);this.hemi.color.setHex(L.sky);this.hemi.groundColor.setHex(L.ground);
      this.hemi.intensity=cave?k*(L.hemi+L.sunI*L.way[1]/Math.hypot(...L.way)):L.hemi;this.light.setRGB(k,k,k);this.shade.copy(this.light).multiplyScalar(cave?1:View3D.shade0())}
    else{this.sun.userData.off=false;W.sky(this,Clock.frac,dk*L.night.field)}
    if(cave||L.real&&dk>0)for(const l of B.lights||[])out.push({x:l.x,y:this.up(l.x,l.y)+Q.up,z:l.y,r:l.r,s:cave?L.fire:dk,c:null});
    W.setLamps(this.U,out,o.fx,o.fz);W.stops(this.scene,this.U,o,Cz,V.w,V.h)}
  // (a frame of the field: where a point of the screen as drawBattle draws it is in 3D, for what it draws over it (World3D lay))
  frame(V,Cz){const c=bcam(),q=V.k,cx=Math.round(c.x*Cz*q)/(Cz*q),cy=Math.round(c.y*Cz*q)/(Cz*q),vw=V.w/Cz,vh=V.h/Cz,W=this.V;W.fit();this.vw=V.w;this.vh=V.h;// (vw, vh: its screen's px, what P answers in: World3D standard)
    if(B.interior)W.wind.still();else W.wind.update(P.x,P.y,performance.now()/1000,B.env?.w||'clear');
    const o=W.aim(this.cam,cx+vw/2,cy+vh/2,(x,y)=>y,Cz,V.w,V.h);this.lit(o,Cz,V);W.sunAt(this.sun,o,Cz,V.w,V.h,this.U,false,this.cam);this.base();this.lists.tick();if(this.cutU){const e=this.cam.matrixWorld.elements;this.cutU.look.value.set(-e[8],-e[9],-e[10]).normalize()}
    // (the camera's view and round it, as far as a turned view sees: what lies flat drawn there, its men stood, its fog laid)
    const M=WORLD3D.fieldWide*Math.max(vw,vh),x0=Math.max(0,cx-M),y0=Math.max(0,cy-M),w=Math.min(BW,cx+vw+M)-x0,h=Math.min(BH,cy+vh+M)-y0;
    CAM_WIDE={x:x0,y:y0,w,h,z:Cz};try{this.flatOn(x0,y0,w,h,Math.min(2,Cz*q,WORLD3D.fieldFlat/Math.max(w,h)));this.figures(Cz*q,cx,cy,Cz);
      veilOver(this,x0,y0,w,h,WORLD3D.veil.res,()=>fogDraw())}finally{CAM_WIDE=null}
    W.men(this.men,this.sun,o,Cz,this.cam,V.w,V.h,this.U);W.draw(this.scene,this.cam);this.on=true;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();
    // (a point of a hill shown at its height)
    this.P=(X,Y)=>{const x=X/Cz+cx,y=Y/Cz+cy,q=o.P(x,y),u=this.up(x,y);if(u){q[0]+=u*o.up[0];q[1]+=u*o.up[1]}return q};return this.P}
  flatOn(x,y,w,h,r){const c=this.fcv,W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r));if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.ftex.dispose()}
    const g=c.getContext('2d'),was=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;
    // (the fallen with a model lie as models (figures): their blood alone here, and alone kept in the field's layer (bare: unit3d.js
    //  fallenBare draws them where no model does))
    const M=this.tape.units,body=drawBody;drawBody=(g,c,q,k,part)=>{const kept=g!==ctx,bare=part==null&&(kept?WORLD3D.units.on:M.on)&&!!M.lies(c);if(bare&&kept)c.bare=true;body(g,c,q,k,bare?1:part)};
    try{fieldFlat(false,'flat')}catch(e){console.warn('3D field: flat',e)}finally{ctx=was;drawBody=body}
    this.laid.laidR.value.set(x,y,w,h);this.ftex.needsUpdate=true}
  // (each that stands drawn onto the tape about its foot and stood there; a leader's name plate put where drawBattle draws it (s
  //  device px a field px, the camera at cx, cy) for namePlates under lay)
  figures(s,cx,cy,Cz){const t=this.tape,k=t.k,was=ctx,K=WORLD3D.reach,NP=NAME_PLATE.q,N=NAME_PLATE,w=FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth,r=w&&cv.width?w/cv.width:1,q=bview().k;
    t.hero.begin();t.units.begin(1);this.trees.begin();this.fires.begin();
    for(const f of B.interior?.fires||[])this.fires.burn(f.x,this.up(f.x,f.y)+1.4,f.y,(f.x*7+f.y)|0,1,1.1);
    try{for(const o of battleEnts()){
      if(o.kind==='rock'&&o.r>0||o.kind==='fur')continue;
      const tree=o.dk===1?o.s?.tree:o.kind==='tree'?obstacleLook(o).s.tree:null;
      if(tree){
        this.trees.add(tree,o.x,o.y,this.up(o.x,o.y),28,o.dk?(o.al??1)*TREE_A:(OBFADE.get(o)??1));
        continue
      }
      const n=NP.length;t.begin(o.x,o.y);ctx=t.ctx;try{drawFieldEnt(o)}catch(e){}finally{ctx=was}
      for(let i=n;i<NP.length;i++){const p=NP[i];p.x=q*Cz*(p.x/k-cx);p.y=q*Cz*(p.y/k-cy);p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}
      const b=t.box,up=this.up(o.x,o.y);if(!b||!t.ops.length){if(t.washes)this.men.washes(this.waters,t,K,{x:o.x,y:o.y,lift:up});continue}b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      this.men.add({x:o.x,y:o.y,lift:up,tilt:this.hills?groundTilt(this.upF,o.x,o.y,up):null,box:b,ops:t.ops,marks:t.marks,sig:t.h+','+t.ops.length});if(t.washes)this.men.washes(this.waters,t,K)}}
    finally{ctx=was}
    const S=camView();for(const c of B.corpses||[])if(c.sp&&(c.bare||!c.baked)&&c.x>S.x-24&&c.x<S.x+S.w+24&&c.y>S.y-24&&c.y<S.y+S.h+24)t.units.falls(c,Math.min(1,(B.t-(c.td||0))/GORE.fall),c.x,this.up(c.x,c.y),c.y);
    t.units.birds.field((x,y)=>this.up(x,y));this.lists.flags(this,t);warBanners3D(t.units.flags,(x,y)=>[x,this.up(x,y),y,1]);t.units.end();this.trees.end();this.fires.end();this.things(t);this.men.end();this.waters.end()}
  // (what stands on a cave's floor (battle/interior.js InteriorArt stand: its stalagmites and stones, a cellar's crates, a camp's
  //  stakes, tents and plunder), each its own picture on its foot, turned to the camera as a man is; its chests are models (base))
  things(t){const S=this.art?this.art.stood:[],was=ctx;
    try{S.forEach((s,i)=>{if(!s.pic)return;t.begin(s.x,s.y);ctx=t.ctx;ctx.drawImage(s.pic,s.x0,s.y0);ctx=was;if(t.box&&t.ops.length)this.men.add({x:s.x,y:s.y,lift:0,box:t.box,ops:t.ops,sig:'std'+i+','+s.x+','+s.y})})}
    finally{ctx=was}}
  // (the field's ground under a point of the screen, field px: the camera's ray onto it, onto a hill at its height)
  at(p){const T=THREE,V=bview(),r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/V.w-1,1-2*p.y/V.h),this.cam);const h=new T.Vector3(),pl=new T.Plane(new T.Vector3(0,1,0),0);if(!r.ray.intersectPlane(pl,h))return null;
    for(let i=0;this.hills&&i<4;i++){pl.constant=-this.up(h.x,h.z);if(!r.ray.intersectPlane(pl,h))return null}return{x:h.x,y:h.z}}
}
