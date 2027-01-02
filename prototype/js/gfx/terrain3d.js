'use strict';
/* (the land from (X, Y), w x h, as it stands: a vertex each step px at its own ground, as high as its lift (ht: game px, liftAt),
   a unit a px each way; the sun reads a slope's lean by WORLD3D.relief.shade. sink: how far under that its water lies there (bed3):
   the vertex that much lower, its picture still read at its lift (its attribute sink: View3D relief). rise: how far its highest
   point stands over its lowest. reliefSteps: the same a step at a time, RELIEF_ROWS rows each) */
const RELIEF_ROWS=16;
function relief(...a){return PX.runSteps(reliefSteps(...a))}
function* reliefSteps(X,Y,w,h,step,ht,sink){const nx=Math.ceil(w/step),ny=Math.ceil(h/step),n=(nx+1)*(ny+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),sk=new Float32Array(n),idx=[];
  for(let j=0;j<=ny;j++){if(j&&j%RELIEF_ROWS===0)yield;for(let i=0;i<=nx;i++){const x=X+Math.min(w,i*step),y=Y+Math.min(h,j*step),k=j*(nx+1)+i,s=sk[k]=sink?sink(x,y):0;pos[k*3]=x;pos[k*3+1]=ht(x,y)-s;pos[k*3+2]=y;uv[k*2]=(x-X)/w;uv[k*2+1]=1-(y-Y)/h}}yield;
  // (each square cut along the corners nearer in height: a bank or a cliff aslant runs straight, where one cut for all made it a saw's edge)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1,H=k=>pos[k*3+1];if(Math.abs(H(a)-H(c+1))<Math.abs(H(a+1)-H(c)))idx.push(a,c,c+1,a,c+1,a+1);else idx.push(a,c,a+1,a+1,c,c+1)}yield;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('sink',new THREE.BufferAttribute(sk,1));g.setIndex(idx);g.computeVertexNormals();
  const N=g.attributes.normal.array,k=WORLD3D.relief.shade;for(let q=0;q<N.length;q+=3){const a=N[q]*k,b=N[q+1]*k+1-k,c=N[q+2]*k,l=Math.hypot(a,b,c)||1;N[q]=a/l;N[q+1]=b/l;N[q+2]=c/l}
  let lo=1e9,hi=-1e9;for(let q=1;q<pos.length;q+=3){if(pos[q]<lo)lo=pos[q];if(pos[q]>hi)hi=pos[q]}
  g.userData.rows={X,Y,w,step,nx,ny};g.userData.rise=hi-lo;return g}
// (a piece of land in the sun's map, casting its own shadow, only where it rises: WORLD3D.shade.hill)
const hillCasts=m=>{m.castShadow=(m.geometry.userData.rise||0)>=WORLD3D.shade.hill;return stopsAsLand(m)};
// Pack the visible columns once per horizontal camera step. Vertical movement only changes the draw range.
function drapeRows(g,b){
  const R=g.userData.rows,s=R.step;
  const j0=Math.max(0,Math.floor((b.y-R.Y)/s)),j1=Math.min(R.ny,Math.ceil((b.y+b.h-R.Y)/s));
  if(j1<=j0||b.x>=R.X+R.w||b.x+b.w<=R.X){g.setDrawRange(0,0);return}
  const x0=Math.max(0,Math.floor((b.x-R.X)/s)),x1=Math.min(R.nx,Math.ceil((b.x+b.w-R.X)/s)),stride=(x1-x0)*6;
  if(x0!==(R.left??0)||x1!==(R.right??R.nx)){
    const index=g.index,full=R.full??=index.array.slice();
    for(let j=0;j<R.ny;j++){
      const start=(j*R.nx+x0)*6;
      index.array.set(full.subarray(start,start+stride),j*stride)
    }
    index.clearUpdateRanges();index.addUpdateRange(0,R.ny*stride);index.needsUpdate=true;
    R.left=x0;R.right=x1
  }
  g.setDrawRange(j0*stride,(j1-j0)*stride)
}
// (the ground row a px of the 2D map shows: the painter's own, else the px's own row)
const depAt=(x,y)=>typeof WorldGround!=='undefined'?WorldGround.row(x,y):y;
/* (the water's bed (the owner, 2026-12-15: "the river should have its depth?", then "Go"): how far under its banks the water lies
   at map px (x, y), game px: none on land; where its chunk is painted wet (rec.wet: a river, a lake, the sea, a moat; ice too) none
   for the first WORLD3D.bed.ramp[0] px from the drawn bank (rec.shd: its foam stays on the bank's edge), then down to bed.deep by
   ramp[1] px out. By its distance, not wet or dry: the land's vertices are step px apart, and a bank cut at them was a saw's edge.
   The 2D map paints water level with its banks; here the banks stand over it) */
function bed3(x,y){const K=WORLD3D.bed;if(!K.deep||typeof WorldArt==='undefined'||!(x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE))return 0;x=Math.floor(x);y=Math.floor(y);
  const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);if(!c||!c.wet||!c.shd)return 0;const i=(y-cy*CHUNK)*c.cv.width+x-cx*CHUNK;
  return c.wet[i]?K.deep*Math.min(1,Math.max(0,(c.shd[i]-K.ramp[0])/(K.ramp[1]-K.ramp[0]))):0}
// A turned span moves a walker in both map axes, independently of deck height.
const STAND3=[0,0,0];
function stand3(x,y){
  const s=typeof bridgeShift==='function'?bridgeShift(x,y,BridgeSpan3D.profile):null;
  STAND3[0]=s?s[0]:0;
  STAND3[1]=(s?-s[1]:0)-(s&&s[2]||MoatDecks3D.at(x,y)?0:bed3(x,y));
  STAND3[2]=s?.[3]||0;
  return STAND3
}
const up3=(x,y)=>(typeof liftAt==='function'?liftAt(x,y):0)-bed3(x,y);
// (its corners, remembered: n of them, each for keep s (a chunk painted meanwhile brings its water's bed); a marcher reads some every frame)
class Land3{
  static at(i,j){
    const L=Land3,q=(i*73+j*179)&(L.n-1),k=i*65536+j,now=Time.t;
    if(L.key[q]===k&&L.map===WM&&now-L.t[q]<L.keep&&now>=L.t[q])return L.h[q];
    if(L.map!==WM){L.map=WM;L.key.fill(-1)}
    const s=WORLD3D.step;L.key[q]=k;L.t[q]=now;return L.h[q]=up3(i*s,j*s)
  }
  // (level from (x, y) a px along (hx, hy), and a corner round it)
  static level(x,y,hx,hy,a){
    const s=WORLD3D.step,h=Land3.at(Math.floor(x/s),Math.floor(y/s));
    for(let d=0;d<=a;d+=s){const i=Math.floor((x+hx*d)/s),j=Math.floor((y+hy*d)/s);if(Land3.at(i,j)!==h||Land3.at(i+1,j)!==h||Land3.at(i,j+1)!==h||Land3.at(i+1,j+1)!==h)return false}
    return true
  }
}
Land3.n=8192;Land3.keep=1;Land3.key=new Float64Array(Land3.n).fill(-1);Land3.t=new Float64Array(Land3.n);Land3.h=new Float64Array(Land3.n);Land3.map=null;
// (the land's height at (x, y) as its mesh has it (reliefSteps): a ledge is a bank a step or so wide there, not a wall; who stands on it stands so, marchdraw.js MarchEdge)
function land3(x,y){const s=WORLD3D.step,i=Math.floor(x/s),j=Math.floor(y/s),u=x/s-i,v=y/s-j,a=Land3.at(i,j),b=Land3.at(i+1,j),c=Land3.at(i,j+1),d=Land3.at(i+1,j+1);if(a===b&&a===c&&a===d)return a;
  if(Math.abs(a-d)<Math.abs(b-c))return v>=u?a+(d-c)*u+(c-a)*v:a+(b-a)*u+(d-b)*v;
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
// (how the entry the 3D view is drawing stands off where the 2D map has it, for a mark queued over it (the owner, 2026-12-15, of what was
//  left: "do those remaining"): [east, up the screen, up its foot] px: its ground's lift, a bridge's deck, the water's bed (world3d.js
//  figures). All 0 outside it: the 2D map puts these in its context's transform (liftDraw, drawMover))
const STOOD3=[0,0,0];

// Painted chunks become meshes in camera order. Under3D covers land still waiting for a mesh.
class Ground3D{
  constructor(V){this.V=V;this.planes=new Map();this.jobs=new Map();this.trees=new Trees3D(V);this.stumps=null;this.plants=null}
  sync(){
    const A=WorldArt,cols=A.cols,sf=WORLD3D.under.soft,want=new Set();
    const tick=CHEAT.noFog||!VIEW_SEEN.on?-1:seenTick;
    let left=A.liveOk?WORLD3D.terrainBuilds:Infinity;const steps=ModelAhead.live;
    for(const k of A.view){
      const rec=A.chunks.get(k);if(!rec)continue;
      const cx=k%cols,cy=Math.floor(k/cols),[X,Y,w,h]=A.rect(cx,cy);
      if(tick!==-1&&!seenAny(X-sf,Y-sf,X+w+sf,Y+h+sf))continue;
      const north=cy>0?A.chunks.get(k-cols)||null:null;
      let p=this.planes.get(k);
      if(p&&p.rec!==rec&&!steps){this.drop(k);p=null}
      if(!p&&left<=0)continue;
      // (made again for a north neighbour painted anew, not for one the painter let go: its rows on this land are as they were)
      // (while the map runs, by its steps (core/frametime.js ModelAhead), the mesh there till now shown on: a piece took 60-130 ms)
      if(left>0&&steps&&(!p||p.rec!==rec||north&&p.nrec!==north)){
        const made=this.work(k,rec,north,[X,Y,w,h]);
        if(made){if(p)this.drop(k);p=made;this.planes.set(k,p)}else{left=0;if(!p)continue}
      }else if(left>0&&(!p||north&&p.nrec!==north)){
        left--;
        if(p)this.drop(k);
        p=this.build(rec,north,X,Y,w,h);
        this.planes.set(k,p)
      }
      want.add(k);
      // A neighbour may have finished painting since this mesh sampled its boundary.
      // (one mesh job a live frame, this among them (terrainBuilds): a chunk finished made its own mesh, the one south of it and
      //  the edges of three more in one frame. Nor for a neighbour only let go: the edge keeps what it sampled)
      const south=cy<A.rows-1,east=cx<cols-1;
      const ed=[south&&A.chunks.get(k+cols)||null,east&&A.chunks.get(k+1)||null,south&&east&&A.chunks.get(k+cols+1)||null];
      if(!p.ed)p.ed=ed;
      else if(left>0&&ed.some((e,i)=>e&&e!==p.ed[i])){
        left--;p.edge??=reliefSteps(X,Y,w,h,WORLD3D.step,liftAt,bed3);
        const g=steps?ModelAhead.run(true,ms=>ModelAhead.steps(p.edge,ms)):{value:PX.runSteps(p.edge)};
        if(g){p.edge=null;this.edge(p,g.value);p.ed=ed.map((e,i)=>e||p.ed[i])}
      }
      if(p.solids.length&&p.tick!==tick){this.scenery(p,tick===-1);p.tick=tick}
      if(!p.seen)this.treeView=null;
      p.seen=true
    }
    for(const [k,p] of this.planes)if(!want.has(k)){
      if(p.seen)this.treeView=null;
      p.seen=false;
      if(this.planes.size>Letgo.of('land'))this.drop(k)
    }
  }
  // (a mesh's land made again as it stands now: its picture and its textures kept)
  edge(p,g){p.mesh.geometry.dispose();p.mesh.geometry=g;hillCasts(p.mesh)}
  // (chunk k's mesh worked on for this frame's share: the mesh once it is done, else null)
  work(k,rec,nrec,box){
    let j=this.jobs.get(k);if(!j||j.rec!==rec||j.nrec!==nrec)this.jobs.set(k,j={rec,nrec,gen:this.buildSteps(rec,nrec,...box)});
    const r=ModelAhead.run(true,ms=>ModelAhead.steps(j.gen,ms));if(!r)return null;
    this.jobs.delete(k);return r.value
  }
  build(...a){return PX.runSteps(this.buildSteps(...a))}
  *buildSteps(rec,nrec,X,Y,w,h){
    const T=THREE,V=this.V,L=yield* Ground3D.laidSteps(rec,nrec,X,Y,w,h);yield;
    const R={X,Y,w,h,N:L.N};
    const tex=V.tex(L.pic,true),two=V.r?.capabilities?.isWebGL2,sh=Ground3D.heights(Water3D.mix(L.shown,rec,nrec,Y,w,h,L.N,two?2:4),w,h+L.N,two),fill=Ground3D.fill(L.fill,L.fw,L.fh);yield;
    const geo=yield* reliefSteps(X,Y,w,h,WORLD3D.step,liftAt,bed3);
    const mesh=new T.Mesh(geo,V.relief(new T.MeshLambertMaterial({map:tex}),sh,fill,R));
    mesh.receiveShadow=true;mesh.userData.ground=true;hillCasts(mesh);
    const fr=rec.fcv&&rec.fr>1?rec.fr:1,props=this.props(rec,fr,X,Y,w,h);
    V.scene.add(mesh);if(props)V.scene.add(props);
    const solids=[],forest=[];
    for(const o of rec.props||[]){
      if(o.x<X||o.y<Y||o.x>=X+w||o.y>=Y+h)continue;
      if(Ground3D.solid(rec,o))solids.push(o);
      if(o.tree||(o.plant||o.kind==='stump')&&(!o.bake||rec.logGround))forest.push(o)
    }
    Ore3D.collect(solids,X,Y,w,h);
    return {rec,nrec,mesh,tex,sh,fill,R,props,solids,forest}
  }
  rows(b){
    for(const p of this.planes.values()){
      const g=p.mesh.geometry;
      if(p.seen)drapeRows(g,b);
      p.mesh.visible=p.seen&&g.drawRange.count>0;
      if(p.solid)p.solid.visible=p.mesh.visible;
      if(p.props){
        const r=p.props.userData.bounds;
        p.props.visible=p.seen&&r.x0<b.x+b.w&&r.x1>b.x&&r.y0<b.y+b.h&&r.y1>b.y
      }
    }
    this.forest(b)
  }
  // The view is snapped to the terrain grid. Repack on movement, discovery, detail changes or a changed chunk.
  // (the small ones, WORLD3D.brush: out of your sight a bush's simpler model; the map zoomed out, drawn only near the camera's middle)
  forest(b,far=MapCam.band()!=='street'||World3D.pace.get('scale')<1){
    const all=CHEAT.noFog||!VIEW_SEEN.on,N=WORLD3D.brush,S=all||!N.on?null:yourSight(),R=Ground3D.near(),m=MapCam.mid,cell=v=>Math.round(v/N.cell),
      key=[b.x,b.y,b.w,b.h,far,all?-1:seenTick,S?cell((S.x0+S.x1)/2)+':'+cell((S.y0+S.y1)/2):'',R<Infinity?cell(m.x)+':'+cell(m.y)+':'+Math.round(R):'',CampSite.rev].join();
    if(key===this.treeView)return;
    this.treeView=key;
    const trees=this.trees,coarse=R<Infinity&&far;
    trees.begin();this.stumps?.begin();this.plants?.begin();
    for(const p of this.planes.values())if(p.seen&&p.forest?.length){
      const r=p.rec.fr||1;
      for(const o of p.forest){
        const {x,y}=o;
        if(x<b.x||x>b.x+b.w||y<b.y||y>b.y+b.h||!all&&!seenAt(x,y)||CampSite.cleared(x,y))continue;
        const g=o.tree||R===Infinity?1:Math.min(1,(R-Math.hypot(x-m.x,y-m.y))/N.soft);
        if(g<=0)continue;
        if(o.plant){
          (this.plants??=new Plants3D(this.V)).place(o,up3(x,y),r,far||!!S&&!S.sees(x,y),g);
          continue
        }
        if(o.kind==='stump'){
          const seed=Math.floor(hs(x*r,y*r,48)*65536);
          (this.stumps??=new Market3D(this.V)).place('stump',x,up3(x,y),y,seed,(1.6+hs(seed,0,49)*.6)/r*g,seed%8);
          continue
        }
        trees.add(o.tree,x,y,up3(x,y),(o.ay-2)/r,1,coarse,o.land??=Ground3D.land(p,x,y))
      }
    }
    trees.end();this.stumps?.end();this.plants?.end()
  }
  // (how far from the camera's middle the small ones are drawn, map px: the map zoomed out (vs under its closest stop), k of what
  //  that stop shows from the middle to a corner; else all the view. Pure)
  static near(vs=VS,vw=VW,vh=VH){const N=WORLD3D.brush,Z=MAPZOOM;return N.on&&vs<Z.near?Math.hypot(vw,vh)/2*vs/Z.near*N.k:Infinity}
  drop(k){this.treeView=null;const p=this.planes.get(k);if(!p)return;this.V.scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();p.tex.dispose();p.sh.dispose();p.fill.dispose();
    if(p.solid){this.V.scene.remove(p.solid);dropMesh(p.solid)}
    if(p.props){this.V.scene.remove(p.props);p.props.geometry.dispose();p.props.material.uniforms.map.value.dispose();p.props.material.dispose()}this.planes.delete(k)}
  /* (what a chunk's land is drawn with: pic, its painted picture (the finer one when there is one) with the north chunk's last N rows
     over it (its land lifted as far as N px shows there); shown, a byte a game px of pic: the lift of the ground that px shows (255:
     none drawn; 250 where the north chunk is not painted yet: never this land's); fill, a px each 2 game px of its own land: the colour of
     the ground there where it shows in pic, else the nearest that shows (behind a ridge, under a lip)) */
  static laid(...a){return PX.runSteps(this.laidSteps(...a))}
  static* laidSteps(rec,nrec,X,Y,w,h){const N=Math.ceil(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/2)+1,H=h+N,src=o=>o.fcv&&o.fr>1?o.fcv:o.cv,fr=rec.fcv&&rec.fr>1?rec.fr:1;
    const pic=mkcv(w*fr,H*fr),g=pic.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src(rec),0,0,w*fr,h*fr,0,N*fr,w*fr,h*fr);
    if(nrec){const s=src(nrec),k=s.width/w;g.drawImage(s,0,s.height-N*k,w*k,N*k,0,0,w*fr,N*fr)}
    for(const o of [rec,nrec])if(o?.logGround&&o.fr===fr){
      terrainPatches(o.props,o.logGround.width,(p,u,v,sw,sh)=>{
        const [x,y]=p.bake,dy=y+N*fr-(o===rec?0:o.fcv.height);
        if(dy+sh>0)g.drawImage(o.logGround,u,v,sw,sh,x,dy,sw,sh)
      })
    }
    yield;const shown=new Uint8Array(w*H),row=(o,j,s)=>{const D=o.dep,b=(s-Y+N)*w,e=j*w;if(!D)return;for(let x=0;x<w;x++){const d=D[e+x];shown[b+x]=d<0?255:d-s>249?249:d<s?0:d-s}};
    for(let s=Y-N;s<Y+h;s++){const j=s-Y;if(j>=0)row(rec,j,s);else if(nrec&&j>=-nrec.cv.height)row(nrec,nrec.cv.height+j,s);else shown.fill(250,(s-Y+N)*w,(s-Y+N+1)*w)}
    yield;// (the fill a px each 2 game px: what only shows behind a ridge needs no finer; 20 to 56 ms a chunk a game px each, 2026-12-14)
    const c=mkcv(w,H),cg=c.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(pic,0,0,w,H);const P=new Uint32Array(cg.getImageData(0,0,w,H).data.buffer),fw=w>>1,fh=h>>1,n0=fw*fh,
      fill=new Uint8Array(n0*4),F=new Uint32Array(fill.buffer),q=new Int32Array(n0),done=new Uint8Array(n0),LI=rec.lift,lf=rec.fr||1,A=0xff000000;let n=0;
    for(let v=0;v<fh;v++)for(let u=0;u<fw;u++){const x=2*u,y=2*v,L=LI?LI[y*w+x]/lf:0,j=Math.round(y+N-L);if(j<0||j>=H)continue;const s=shown[j*w+x];if(s!==255&&Math.abs(s-L)>2)continue;const i=v*fw+u;F[i]=P[j*w+x]|A;done[i]=1;q[n++]=i}
    yield;// (behind a ridge: the nearest that shows, one step at a time out from all that show)
    let left=n0-n;const go=(b,i)=>{if(!done[b]){done[b]=1;F[b]=F[i];q[n++]=b;left--}};
    for(let a=0;a<n&&left>0;a++){const i=q[a],u=i%fw;if(u>0)go(i-1,i);if(u<fw-1)go(i+1,i);if(i>=fw)go(i-fw,i);if(i+fw<n0)go(i+fw,i)}
    return{pic,shown,fill,fw,fh,N}}
  // The ground shader reads red (the lift) and green (the water: Water3D mix). WebGL 1 has no texture of two.
  static heights(d,w,h,two){
    const T=THREE,t=new T.DataTexture(d,w,h,two?T.RGFormat:T.RGBAFormat);
    t.needsUpdate=true;return t
  }
  static fill(d,w,h){
    const T=THREE,t=new T.DataTexture(d,w,h);
    t.magFilter=t.minFilter=T.LinearFilter;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t
  }
  // (the ground's own colour round (x, y) in chunk p: its fill's (laid), the mean of a few px about it)
  static land(p,x,y){
    const {data:d,width:w,height:h}=p.fill.image,R=p.R,k=TREE3D.soil.ring,q=[0,0,0];
    for(let i=0;i<9;i++){
      const a=i*2.4,l=i?k*Math.sqrt(i/8):0,u=Math.max(0,Math.min(w-1,Math.floor((x+l*Math.cos(a)-R.X)/R.w*w))),v=Math.max(0,Math.min(h-1,Math.floor((y+l*Math.sin(a)-R.Y)/R.h*h)));
      for(let c=0;c<3;c++)q[c]+=d[4*(v*w+u)+c]
    }
    return new THREE.Color().setRGB(q[0]/2295,q[1]/2295,q[2]/2295,THREE.SRGBColorSpace)
  }
  static solid(rec,o){return o.s&&(o.kind==='rock'||o.kind==='log'&&(!o.bake||rec.logGround))}
  scenery(p,all){
    const list=all?p.solids:p.solids.filter(o=>seenAt(o.x,o.y));
    if(p.count===list.length)return;
    p.count=list.length;
    if(p.solid){this.V.scene.remove(p.solid);dropMesh(p.solid)}
    const batch=new PropBatch3D(),k=1/(p.rec.fr||1);
    for(const o of list){
      const {x,y,s}=o,up=up3(x,y),clim=CLIMS[terClimate(Math.floor(x),Math.floor(y))];
      if(o.kind==='ore')Ore3D.draw(batch,x,up,y,o.d,clim);
      else if(o.kind==='rock')batch.rock(x,y,up,(s.width-4)*k,(s.height-4)*k,clim);
      // worldflora.logPic has seven margin pixels and a length of 10 + variant.
      else{const length=s.width-7;batch.log(x,y,up,length,length-10,k,clim)}
    }
    p.solid=batch.mesh(this.V);if(p.solid)this.V.scene.add(p.solid)
  }
  // The remaining standing pictures share one sheet.
  props(rec,fr,X,Y,w,h){const T=THREE,L=(rec.props||[]).filter(o=>!o.bake&&!o.tree&&!o.plant&&o.kind!=='stump'&&o.s&&!Ground3D.solid(rec,o)&&o.x>=X&&o.y>=Y&&o.x<X+w&&o.y<Y+h);if(!L.length)return null;
    const pics=new Map();let x=1,y=1,row=0;const S=1024;for(const o of L){if(pics.has(o.s))continue;const s=o.s;if(x+s.width+1>=S){x=1;y+=row+2;row=0}row=Math.max(row,s.height);pics.set(o.s,[x,y]);x+=s.width+2}
    const H=Math.min(4096,1<<Math.ceil(Math.log2(y+row+2))),c=mkcv(S,H),g=c.getContext('2d');for(const [s,[px,py]] of pics)g.drawImage(s,px,py);
    const k=1/fr,pos=[],uv=[],an=[],idx=[],bounds={x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity};
    for(const o of L){const s=o.s,[u,v]=pics.get(s),i=pos.length/3;
      const pad=Math.hypot(Math.max(o.ax,s.width-o.ax),Math.max(o.ay,s.height-o.ay))*k;
      bounds.x0=Math.min(bounds.x0,o.x-pad);bounds.x1=Math.max(bounds.x1,o.x+pad);
      bounds.y0=Math.min(bounds.y0,o.y-pad);bounds.y1=Math.max(bounds.y1,o.y+pad);
      for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){pos.push((s.width*a-o.ax)*k,(o.ay-s.height*b)*k,0);uv.push((u+s.width*a)/S,1-(v+s.height*b)/H);an.push(o.x,up3(o.x,o.y),o.y)}
      idx.push(i,i+1,i+2,i,i+2,i+3)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('anchor',new T.Float32BufferAttribute(an,3));geo.setIndex(idx);
    const m=new T.Mesh(geo,this.V.standMat(this.V.tex(c)));m.userData.bounds=bounds;m.frustumCulled=false;m.renderOrder=1;return m}
}

// Paint into the existing ground overlay. Its rows use the land's painted lift, before the 3D water bed sinks.
class Waterline3D{
  constructor(){this.banks=new WeakMap()}
  // The atlas already discarded shore pixels hidden by a higher bank. Follow the depth gradient into open water.
  bank(rec){
    const S=rec.shore,w=rec.cv.width,h=rec.cv.height,r=rec.fr||1,Y=rec.cy*CHUNK,D=rec.shd;
    const points=[];
    for(let i=0;i<S.length;i+=3){
      const x=Math.floor(S[i]/r),row=Math.floor(S[i+1]/r),y=rec.dep[row*w+x]-Y;
      if(y<0||y>=h)continue;
      const j=y*w+x;
      if(!rec.wet[j]||rec.ice?.[j])continue;
      const dx=D[j+(x+1<w?1:0)]-D[j-(x>0?1:0)],dy=D[j+(y+1<h?w:0)]-D[j-(y>0?w:0)];
      const n=Math.hypot(dx,dy)||1;
      points.push(S[i]/r,S[i+1]/r,dx/n,dy/n,S[i+2]/100)
    }
    const bank=Float32Array.from(points);
    this.banks.set(rec,bank);return bank
  }
  shore(rec){
    if(!rec?.shore?.length||!rec.dep||!rec.shd||!rec.wet)return;
    const X=rec.cx*CHUNK,Y=rec.cy*CHUNK,w=rec.cv.width,h=rec.cv.height;
    if(X>this.x1||Y>this.y1||X+w<this.x0||Y+h<this.y0)return;
    const A=this.banks.get(rec)||this.bank(rec),K=WORLD3D.waterline;
    const angle=this.time*2*Math.PI/K.period,g=this.g,r=this.r;
    g.fillStyle='#ddf4ef';
    for(let i=0;i<A.length;i+=5){
      const x=X+A[i],y=Y+A[i+1];
      if(x<this.x0||x>=this.x1||y<this.y0||y>=this.y1||viewState(x,y)!==2)continue;
      const crest=Math.sin(angle+A[i+4]);
      if(crest<-.45)continue;
      g.globalAlpha=K.foam*(.45+.55*crest);
      g.fillRect(Math.floor(x*r)-this.ox,Math.floor(y*r)-this.oy,1,1);
      if(!this.detail||crest<.06)continue;
      const d=.6+K.wash*(1-crest),u=Math.round(A[i]+A[i+2]*d),v=Math.round(A[i+1]+A[i+3]*d);
      if(u<0||u>=w||v<0||v>=h)continue;
      const j=(rec.dep[v*w+u]-Y)*w+u;
      if(!rec.wet[j]||rec.ice?.[j]||rec.shd[j]<2)continue;
      g.globalAlpha=K.ripple*crest;
      g.fillRect((X+u)*r-this.ox,(Y+v)*r-this.oy,1,1)
    }
  }
  // Each pile has a broken collar and a spreading arc. A stone cutwater has two sloping faces.
  contact(x,y,ux,uy,side,tip=0){
    if(x<this.x0-7||x>this.x1+7||y<this.y0-7||y>this.y1+7||viewState(x,y)!==2)return;
    const K=WORLD3D.waterline,phase=(this.time/K.eddy+hs(x,y,548))%1;
    const n=tip?20:16,g=this.g;
    for(let j=0;j<2;j++){
      const wave=j?phase*K.spread:0;
      g.globalAlpha=j?K.ripple*(1-phase):K.foam*(.7+.24*Math.cos(phase*2*Math.PI));
      for(let i=0;i<n;i++){
        if((i+Math.floor(phase*4))%7>4)continue;
        const t=i/(n-1)*2-1,a=t*(tip?1.57:2.3);
        const u=tip?t*1.7+wave*Math.sin(a):(.96+wave)*Math.sin(a);
        const v=tip?(1-Math.abs(t))*(tip+.64)+wave*Math.cos(a):(.96+wave)*Math.cos(a);
        const px=x+ux*u-uy*side*v,py=y+uy*u+ux*side*v;
        if(!WorldGround.open(px,py))continue;
        const sy=py-liftAt(px,py);
        if(Math.abs(depAt(px,sy)-py)>1)continue;
        g.fillRect(Math.floor(px*this.r)-this.ox,Math.floor(sy*this.r)-this.oy,1,1)
      }
    }
  }
  supports(x,y,ux,uy,posts){
    for(const [u,v,tip] of posts)this.contact(x+ux*u-uy*v,y+uy*u+ux*v,ux,uy,Math.sign(v),tip)
  }
  draw(g,c,r,now,detail,bridges,decks){
    const world=WorldArt;
    this.g=g;this.r=r;this.time=reducedMotion()?0:now/1000;this.detail=detail;
    this.ox=Math.round(c.x*r);this.oy=Math.round(c.y*r);
    this.x0=c.x;this.y0=c.y;this.x1=c.x+g.canvas.width/r;this.y1=c.y+g.canvas.height/r;
    g.save();g.setTransform(1,0,0,1,0,0);
    try{
      if(!Water3D.on())for(const k of world.view)this.shore(world.chunks.get(k));
      if(!detail)return;
      g.fillStyle='#c5e9ea';
      for(const [b,{mesh}] of bridges)if(mesh.visible){
        this.supports(mesh.position.x,mesh.position.z,b.ux,b.uy,mesh.userData.contacts)
      }
      for(const d of decks)this.supports(d.x,d.z,d.dx,d.dz,d.posts??HarborModel3D.piles(d.len))
    }finally{g.restore()}
  }
}

/* What lies flat on the ground, as the 2D map's passes flat and splashes draw it, on one sheet a little wider than the view, laid just
   over the ground: the realms' tint, the tracks, the estates' fields and yards (kept: made again as the view moves on, or after a
   while), and over them each frame the ground's life: the grass in the wind (terrainEnts), the water's glints and the fish
   (drawEnv 0), the ripples and the flyers' shadows (ambientFlat), at the scene's fine px */
class Flat3D{
  // (its picture laid on each chunk's land as it stands, by the land's own material: V.flatMap over V.flatR, View3D relief)
  // (paint: the ground's life counted as it is drawn (PaintCount); pb: where it painted the last time (the sheet's px), none: nothing)
  // (kb: the box its kept part is made for, kd: that part's px as made; lb: the box the sheet is laid for; todo: what of the kept
  //  part is still to be laid (make))
  constructor(V){this.V=V;this.kept=mkcv(64,64);this.cv=mkcv(64,64);this.tex=V.flatMap.value=V.tex(this.cv);this.at=null;this.c=null;this.t=0;this.lt=0;this.water=new Waterline3D();this.grass=new Grass3D(V);this.stand=new Stand3D(V);this.paint=new PaintCount();this.pb=null;this.kb=null;this.kd=null;this.lb=null;this.todo=null}
  // (B: the box the camera sees (View3D seen); the kept part made again too when the view leaves the box it was made for)
  /* (between its makings sent to the graphics chip only when the ground's life painted on it, now or the last time it was sent: the
     owner's phone, 2026-12-18, standing in a meadow, where the grass stands as cards and nothing is painted on the sheet: 448 by
     540 px of it were copied and sent ten times a second all the same) */
  /* (its box the view's (View3D seen: padded, snapped, one size), kept while the view stays in it, and sent whole only when made for a
     new box, or when the yards on it changed. The owner's phone, 2026-12-18, "Go with all three": 3D pictures sent 3 to 4 ms a
     frame walking, the whole sheet sent three times a second for its time alone) */
  /* (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?": walking, half the long frames were this sheet's.
     Its kept part was made again every flat.ms, the part round your sight drawn over it and all of that sent, in one frame, 3 times
     a second: 15 ms of a frame at a phone's speed. Now a frame makes the kept part or draws the sheet, never both: the making's
     frame draws nothing on the sheet (make), the next lays what changed (lay), and only that is sent; nothing changed, nothing is
     laid for it. A new box is laid the frame after too, while the sheet as it lies still holds all the camera sees (holds: B less
     its pad); a view that jumped or grew past it, at once) */
  sync(F,B){const cam=F.cam,FL=WORLD3D.flat,now=performance.now(),k=this.kb,p=WORLD3D.seen.pad,out=!k||!Flat3D.holds(k,B,0);
    if(this.todo?out&&!Flat3D.holds(k,B,p):out||Math.hypot(cam.x-this.at.x,cam.y-this.at.y)>=FL.move||now-this.t>=FL.ms){
      this.todo=this.make(F,out?B:k,now);if(this.lb&&Flat3D.holds(this.lb,B,p))return}
    else if(!this.todo&&now-this.lt<World3D.pace.get('life'))return;
    this.lay(F,now)}
  // (box k holds box B less p px a side)
  static holds(k,B,p){return B.x+p>=k.x&&B.y+p>=k.y&&B.x+B.w-p<=k.x+k.w&&B.y+B.h-p<=k.y+k.h}
  /* (the kept part made for the box k: the realms' tint, the tracks, the estates' fields and yards, the dry ditches' earth
     (world/townwalls.js TownWall.ditches), and what stands in them stood up
     (Stand3D). What of it changed since its last making: 'all' (another box), null (nothing), else its box [x0, y0, x1, y1], the
     kept part's px (a game px each): read back and held against the last making's, px by px (its canvas lives in memory: mkcv) */
  make(F,k,now){const K=this.kept,w=k.w,h=k.h,c={x:k.x,y:k.y},o=this.kb,was=ctx,vw=VW,vh=VH;this.kb=k;this.at={x:F.cam.x,y:F.cam.y};this.t=now;
    if(K.width!==w||K.height!==h){K.width=w;K.height=h}const g=K.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
    ctx=g;VW=w;VH=h;this.stand.begin();LOT_STAND.to=this.stand;try{drawLand(c,'tint');if(MapCam.shows('tracks'))drawTracks(c);drawEstates(c,F.V);if(typeof TownWall!=='undefined')TownWall.ditches(c)}catch(e){}finally{ctx=was;VW=vw;VH=vh;LOT_STAND.to=null}this.stand.end();
    const d=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),a=o&&o.x===k.x&&o.y===k.y&&o.w===w&&o.h===h?this.kd:null;this.kd=d;return a?Flat3D.changed(a,d,w):'all'}
  // (the box of the px that differ between two pictures w px wide, a word a px: [x0, y0, x1, y1], x1 and y1 past it; null: none)
  static changed(a,b,w){let x0=w,y0=-1,x1=-1,y1=-1;for(let y=0,i=0;i<b.length;y++)for(let x=0;x<w;x++,i++)if(a[i]!==b[i]){if(y0<0)y0=y;y1=y;if(x<x0)x0=x;if(x>x1)x1=x}return y0<0?null:[x0,y0,x1+1,y1+1]}
  /* (the sheet drawn from the kept part, with the sites' yards and the ground's life over it, and sent: whole when it is laid for a
     new box or another size, or the yards changed; else only where the kept part changed (todo) and where the ground's life painted,
     now and the last time) */
  lay(F,now){const m=this.todo,r=typeof sceneRes==='function'?sceneRes():1,K=this.kept,kb=this.kb,w=kb.w,h=kb.h,W=w*r,H=h*r,was=ctx,vw=VW,vh=VH,Z=this.paint,S=yourSight(F.V);let whole=m==='all';this.todo=null;this.lt=now;
    if(this.lb!==kb){this.lb=kb;this.c={x:kb.x,y:kb.y};this.V.flatR.value.set(kb.x,kb.y,w,h)}
    const c=this.c;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;this.tex.dispose();whole=true}
    // (the sites' yards, queued as their entries drew: World3D yard; a change in them uploaded whole)
    const Y=World3D.yards||[],ys=Y.map(q=>Math.round(q.x)+','+Math.round(q.y)).join(';');if(ys!==this.ysig){this.ysig=ys;whole=true}
    // (drawn whole onto the sheet, or only the part to be sent, onto a sheet of its own (part): the same px, X, Y its corner on the sheet)
    const R=this.part(S,c,r,W,H,whole?null:m,whole),g=R.g,X=R.x0,Y0=R.y0,cw=R.w,ch=R.h;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.imageSmoothingEnabled=false;g.drawImage(K,X/r,Y0/r,cw/r,ch/r,0,0,cw,ch);g.setTransform(r,0,0,r,-X,-Y0);
    for(const q of Y)g.drawImage(q.cv,q.x-c.x,q.y-c.y,q.w,q.h);
    ctx=Z.on(g);VW=w;VH=h;const life=MapCam.shows('life');TGRASS.stand=this.grass;
    // (the flyers' shadows only in your sight, as the 2D map shows them: out of it the fog lays the land as you remember it)
    try{if(typeof viewSeen==='function')viewSeen(c);if(life&&!F.fight)drawSafe(drawEnv,c,F.V,0,Water3D.on());drawSafe(terrainEnts,[],c);
      // (on the counted context: its foam is the ground's life too; it draws in the sheet's own px, from its corner: the part's here)
      this.water.draw(ctx,X||Y0?{x:c.x+X/r,y:c.y+Y0/r}:c,r,now,life,World3D.bridges.made,World3D.harbor.decks);
      if(life){g.save();g.beginPath();for(const e of S.eyes){g.moveTo(e.x-c.x+e.r,e.y-c.y);g.arc(e.x-c.x,e.y-c.y,e.r,0,2*Math.PI)}g.clip();drawSafe(ambientFlat,c);g.restore()}}
    finally{ctx=was;VW=vw;VH=vh;TGRASS.stand=null}
    this.grass.end(r>1);const lit=Z.n>0,P=Z.box,was1=this.pb;this.pb=lit?[P[0]+X,P[1]+Y0,P[2]+X,P[3]+Y0]:null;
    if(whole)this.tex.needsUpdate=true;else if(R.w>0)this.send(R,H,[this.pb,was1,m&&m.map(v=>v*r)])}
  /* (of the part R drawn, sent only the boxes' own box (the sheet's px; none of them: nothing sent), flipped (its rows from the
     foot), H the sheet's height: on a sheet of its own when that is under live.cut of R, else R whole. The owner's phone,
     2026-12-18: the ground's life sent as all your sight seven times a second, its grass standing as cards and only the shore's
     foam and a few tufts painted) */
  send(R,H,boxes){const r=this.V.r,L=WORLD3D.flat.live;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const b of boxes)if(b){x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}
    x0=Math.max(R.x0,Math.floor(x0));y0=Math.max(R.y0,Math.floor(y0));x1=Math.min(R.x0+R.w,Math.ceil(x1));y1=Math.min(R.y0+R.h,Math.ceil(y1));
    if(x1<=x0||y1<=y0)return;
    if((x1-x0)*(y1-y0)>=L.cut*R.w*R.h){if(R.all)this.tex.needsUpdate=true;else r.copyTextureToTexture(R.v.set(R.x0,H-R.y0-R.h),R.tex,this.tex);return}
    const w=x1-x0,h=y1-y0,b=this.cut||(this.cut={cv:mkcv(w,h),v:new THREE.Vector2()});if(!b.tex)b.tex=new THREE.Texture(b.cv);
    if(b.cv.width!==w||b.cv.height!==h){b.cv.width=w;b.cv.height=h}const g=b.cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(R.cv,x0-R.x0,y0-R.y0,w,h,0,0,w,h);
    r.copyTextureToTexture(b.v.set(x0,H-y1),b.tex,this.tex)}
  /* (between its makings only the part of the sheet round your sight is drawn and sent (WORLD3D.flat live): the ground's life moves
     only there (fog.js VIEW_SEEN: land out of your sight drawn still, the flyers' shadows not at all), so the rest is as last sent.
     Its box on the sheet, x0, y0, w, h (px, whole game px: as the sheet's own px fall), its sheet g to draw it on (then sent, flipped:
     its rows from the foot); w 0: none of it on the sheet (drawn on a px, the grass standing all the same, and not sent). X: a
     box of the sheet's game px it holds too (where the kept part changed: lay). all: it is the sheet itself, drawn whole: asked
     for, or the part is over live.most of it. The owner's phone, 2026-12-18: the whole sheet drawn each time and its part copied
     out of it; 2026-12-19: over live.most of it the sheet was sent whole each time, painted on or not, 42 of the 56 whole sheets
     sent in 30 s of walking) */
  part(S,c,r,W,H,X,all=false){const L=WORLD3D.flat.live,p=L.pad,gw=W/r,gh=H/r,x0=Math.max(0,Math.floor(Math.min(S.x0-S.rm-p-c.x,X?X[0]:Infinity))),y0=Math.max(0,Math.floor(Math.min(S.y0-S.rm-p-c.y,X?X[1]:Infinity))),
      x1=Math.min(gw,Math.ceil(Math.max(S.x1+S.rm+p-c.x,X?X[2]:-Infinity))),y1=Math.min(gh,Math.ceil(Math.max(S.y1+S.rm+p-c.y,X?X[3]:-Infinity))),on=x1>x0&&y1>y0,w=on?(x1-x0)*r:0,h=on?(y1-y0)*r:0;
    if(all||w*h>L.most*W*H)return{all:true,cv:this.cv,g:this.cv.getContext('2d'),x0:0,y0:0,w:W,h:H};
    const b=this.bit||(this.bit={cv:mkcv(1,1),v:new THREE.Vector2()});if(!b.tex)b.tex=new THREE.Texture(b.cv);const cw=Math.max(1,w),ch=Math.max(1,h);if(b.cv.width!==cw||b.cv.height!==ch){b.cv.width=cw;b.cv.height=ch}
    b.g=b.cv.getContext('2d');b.x0=on?x0*r:-r;b.y0=on?y0*r:-r;b.w=w;b.h=h;return b}
}

/* A fight on the map's ground marks: what drawBattle lays flat on its field (render.js fieldFlat: the rings under the selected, the
   order paths, a shooter's reach, dust and shockwaves), on a sheet of their own over the flat one and under everyone standing,
   as drawn (not lit: marks, read by night too): the flat sheet's material reads it last (View3D relief: marks over markR). The
   owner, 2026-12-16: "Make unit highlight below characters": they were played over the 3D picture, so over the men. Drawn
   again as often as the ground's life is (a spreading ring, every M.quick ms). The sheet is a plan of the ground, as seen from
   straight above, nothing on it lifted (vfx.js GROUND3, onPlan): each px of the land, and of a bridge's deck, reads the mark at its own
   point, so a reach lies over slopes and steps as it is */
class Marks3D{
  constructor(V){this.V=V;this.cv=mkcv(4,4);this.tex=V.marks.value=V.raw(this.cv);this.tex.magFilter=this.tex.minFilter=THREE.NearestFilter;this.lt=0;this.on=false}
  // (a fight's box on the ground, its corner (x, y) and s px a side, within the land the flat sheet's k shows: that is the map's
  //  picture, the land lifted, so ground up to up px further down shows in it; null: none of it. Pure)
  static box(x,y,s,k,up){return Marks3D.clip(Math.floor(x),Math.floor(y),Math.ceil(x+s),Math.ceil(y+s),Marks3D.under(k,up))}
  static under(k,up){return{x:k.x,y:k.y,w:k.w,h:k.h+up}}
  static clip(x0,y0,x1,y1,k){x0=Math.max(k.x,x0);y0=Math.max(k.y,y0);x1=Math.min(k.x+k.w,x1);y1=Math.min(k.y+k.h,y1);return x1>x0&&y1>y0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null}
  // (on the map, no fight: round the rings under what you chase and what the pointer is on (worldui.js wuiFeet), their boxes on
  //  the ground; null: none)
  static feetBox(k){return onPlan(()=>Marks3D.feetAt(k))}
  static feetAt(k){const M=WORLD3D.marks;if(!M.on||!k||G.mode!=='world')return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const o of wuiFeetOf()){const b=wuiBox(o)||[o.x-8,o.y-16,o.x+8,o.y+4],l=wuiL(o.x,o.y);x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]-l);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3]-l)}
    if(Sneak.now){const b=Sneak.box();x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}// (and their guards' sight, sneaking out: world/sneak.js)
    if(x1<=x0)return null;const q=M.pad,X=Math.floor(x0-M.pad),Y=Math.floor(y0-M.pad);// (its size by pad px: made again seldom as they walk)
    return Marks3D.clip(X,Y,X+Math.ceil((x1+M.pad-X)/q)*q,Y+Math.ceil((y1+M.pad-Y)/q)*q,Marks3D.under(k,M.up))}
  // (k: the flat sheet's box. true: the marks are on it, and drawBattle lays none over the picture)
  sync(k){const M=WORLD3D.marks,w=M.on&&G.mode==='battle'&&B&&B.world,q=w&&k&&w.box(),R=q?Marks3D.clip(Math.floor(q.x),Math.floor(q.y),Math.ceil(q.x+q.w),Math.ceil(q.y+q.h),Marks3D.under(k,M.up)):null,U=this.V.markR.value;
    if(!R)return this.feet(k);
    const now=performance.now();const life=World3D.pace.get('life');if(this.on&&now-this.lt<(life<=M.life&&areaLive()?M.quick:life))return true;this.lt=now;
    const r=M.res,W=R.w*r,H=R.h*r,c=this.cv,z=r/w.scale,was=ctx;if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.tex.dispose()}
    const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(z,0,0,z,(w.x0-R.x)*r,(w.y0-R.y)*r);
    CAM_WIDE={x:(R.x-w.x0)*w.scale,y:(R.y-w.y0)*w.scale,w:R.w*w.scale,h:R.h*w.scale,z:bcam().z};ctx=g;
    try{g.save();w.clipSight();onPlan(()=>fieldFlat(false,'flat'));g.restore()}catch(e){console.warn('3D view: marks',e)}finally{ctx=was;CAM_WIDE=null}
    U.set(R.x,R.y,R.w,R.h);this.tex.needsUpdate=true;this.on=true;return true}
  // (the map's rings (feetBox), drawn again as often as the ground's life, or at once when they moved)
  feet(k){const R=Marks3D.feetBox(k),U=this.V.markR.value;
    if(!R){if(this.on){this.on=false;U.set(0,0,0,0)}return false}
    const now=performance.now(),at=R.x+','+R.y+','+R.w+','+R.h;if(this.on&&at===this.at&&now-this.lt<(Sneak.now?33:World3D.pace.get('life')))return true;this.lt=now;this.at=at;
    const r=WORLD3D.marks.res,W=R.w*r,H=R.h*r,c=this.cv,was=ctx;if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.tex.dispose()}
    const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,-R.x*r,-R.y*r);ctx=g;
    try{onPlan(()=>wuiFeet({x:0,y:0}))}catch(e){console.warn('3D view: rings',e)}finally{ctx=was}
    U.set(R.x,R.y,R.w,R.h);this.tex.needsUpdate=true;this.on=true;return true}
}

/* The veil: what the 2D map lays over everything it drew, the fog of war (fog.js drawWorldFog) and the night (WorldFrame night: the
   light map, the fires' glow), drawn twice on sheets over the view and round it, once on black and once on mid grey. Each is the
   scene times M plus A (darkening, covering and lighting all are), so black gives A and grey M/2 + A: every material in the scene
   then takes its colour times M plus A at the ground point under it (View3D veiled; a picture standing, at its foot) */
class Veil3D{
  constructor(V){this.V=V;this.a=mkcv(64,64);this.g=mkcv(64,64);this.ta=V.raw(this.a);this.tg=V.raw(this.g);V.veilU.veilA.value=this.ta;V.veilU.veilG.value=this.tg}
  // (B: the box the camera sees, its feet's and its pictures' (View3D seen))
  // (real: the night's dark is the scene's own light (WORLD3D.light.real), so the veil lays the fog and the glows only)
  // (kept while it was made under the pace's life ms ago, for the view as it is now but for veil.move px a side: the fog's own picture is
  //  kept as long (fog.js WFOG mistEvery), and a fire's glow flickers no faster; it lies on the ground, so the camera may move
  //  under it. Was drawn twice and sent twice every frame)
  sync(F,B,real=false){const Q=WORLD3D.veil,r=Q.res,w=B.w,h=B.h,W=Math.ceil(w*r),H=Math.ceil(h*r),c={x:B.x,y:B.y},was=ctx,vw=VW,vh=VH,LQ=LIGHTQ,a=typeof darkness==='function'?darkness():0,now=performance.now(),k=this.kb;
    if(k&&k.real===real&&now-k.t<World3D.pace.get('life')&&Math.max(Math.abs(k.x-B.x),Math.abs(k.y-B.y),Math.abs(k.x+k.w-B.x-w),Math.abs(k.y+k.h-B.y-h))<Q.move)return a;this.kb={x:B.x,y:B.y,w,h,real,t:now};
    for(const [cv,t] of [[this.a,this.ta],[this.g,this.tg]])if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;t.dispose()}
    // (the lights queued as the entries drew, at the view's corner: moved to the sheet's)
    LIGHTQ=LQ.map(L=>Object.assign({},L,{x:L.x+F.cam.x-c.x,y:L.y+F.cam.y-c.y}));
    try{for(const [cv,base] of [[this.a,'#000'],[this.g,'#808080']]){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,0,0);
      ctx=g;VW=w;VH=h;if(!CHEAT.noFog)drawSafe(drawWorldFog,c,F.V);drawSafe(()=>WorldFrame.prototype.night.call({cam:c,real}))}}
    finally{ctx=was;VW=vw;VH=vh;LIGHTQ=LQ}
    this.ta.needsUpdate=this.tg.needsUpdate=true;this.V.veilU.veilR.value.set(c.x,c.y,w,h);return a}
}

/* What lies under the land (the owner, 2026-12-15, of the band of green where no land was drawn, a straight edge against the fog:
   "make the render edge black so it blend with the fog? Otherwise this will kill the immersive"): one sheet under all the map the
   camera sees (B: View3D seen), behind everything, in the minimap's colours smoothed (the 2D map's stand-in for land
   not painted yet: WorldArt standIn), under the veil as the land is. So land never seen, which is not drawn (Ground3D seen), is the
   fog's own dark, and land known but still being painted is its colours, not a hole; off the map's edge, the scene's background
   (View3D dark)
   (behind everything: as far as the camera sees (its px's depth the far end's, as three lays its own background), and drawn last
   of what is not see-through, so only where nothing was: was drawn first, over all the view, and then covered, a px of the ground
   shaded once for nothing) */
class Under3D{
  constructor(V){const T=THREE;this.V=V;this.cv=null;this.tex=null;const m=this.mat=V.veiled(new T.MeshBasicMaterial({depthWrite:false}),V.veilU,false,true,true),vb=m.onBeforeCompile;
    m.onBeforeCompile=s=>{vb(s);s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\ngl_Position.z=gl_Position.w;')};m.customProgramCacheKey=()=>'veil-under';
    this.mesh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m);this.mesh.frustumCulled=false;this.mesh.renderOrder=WORLD3D.under.last;this.mesh.visible=false;V.scene.add(this.mesh)}
  sync(B){const T=THREE,W=MW*TILE,H=MH*TILE,p=WORLD3D.under.pad,x0=Math.max(0,B.x-p),y0=Math.max(0,B.y-p),x1=Math.min(W,B.x+B.w+p),y1=Math.min(H,B.y+B.h+p),m=this.mesh,c=WorldArt.mini(1);
    if(!(m.visible=x1>x0&&y1>y0))return;
    if(c!==this.cv){this.tex?.dispose();this.cv=c;const t=this.tex=new T.Texture(c);t.needsUpdate=true;t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;this.mat.map=t;this.mat.needsUpdate=true}
    m.position.set((x0+x1)/2,0,(y0+y1)/2);m.scale.set(x1-x0,1,y1-y0);this.tex.repeat.set((x1-x0)/W,(y1-y0)/H);this.tex.offset.set(x0/W,1-y1/H)}
}

/* The land never seen under what stands (fog.js: the 2D map draws nothing there, VIEW_SEEN): how dark the fog lays it (wfogDark,
   as the veil draws it: your sight keeps it off but for its last tenth) at each cell (WFOG.cell px) of the box the camera sees, on a
   small sheet, after the veil (its grid eased and blurred then: wfogStep), read by each picture standing on it (View3D
   standMat: faded out from WORLD3D.known[0] of it, gone at [1]); made again only when the box, your sight or the fog's grid changed.
   No fog (CHEAT noFog, VIEW_SEEN off): all of it known */
class Known3D{
  constructor(V){this.V=V;this.C=0;this.R=0;this.d=null;this.tex=null}
  sync(F,B){const U=this.V.veilU,O=typeof WFOGV!=='undefined'?WFOGV:null,cs=WFOG.cell,c0=Math.floor(B.x/cs)-1,r0=Math.floor(B.y/cs)-1,C=Math.ceil(B.w/cs)+3,R=Math.ceil(B.h/cs)+3;
    if(C!==this.C||R!==this.R){this.tex?.dispose();this.key=null;this.C=C;this.R=R;this.d=new Uint8Array(C*R*4);const t=this.tex=new THREE.DataTexture(this.d,C,R);t.magFilter=t.minFilter=THREE.LinearFilter;U.known.value=t}
    // (no key while a cell clears: wfogStep's act)
    const d=this.d,S=yourSight(F.V),none=!O||CHEAT.noFog||!VIEW_SEEN.on,key=none?'none':O.act?null:[c0,r0,C,R,S.ver,O.v,F.V,seenTick].join();if(key&&key===this.key)return;this.key=key;U.knownR.value.set(c0*cs,r0*cs,C*cs,R*cs);
    if(none)d.fill(0);
    else{const v=O.v,off=v-F.V,tn=v*.1,far=tn+Math.abs(off)+1,gy=typeof WorldGround!=='undefined'?(x,y)=>WorldGround.row(x,y):(x,y)=>y;
      for(let j=0;j<R;j++){const y=(r0+j+.5)*cs;for(let i=0;i<C;i++){const x=(c0+i+.5)*cs,Y=gy(x,y);d[(j*C+i)*4]=Math.round(255*wfogDark(S.edge(x,Y,far)-off,wfogAt(O,x,Y),tn))}}}
    this.tex.needsUpdate=true}
}
