'use strict';
/* (the land from (X, Y), w x h, as it stands: a vertex each step px at its own ground, as high as its lift (ht: game px, liftAt),
   a unit a px each way; the sun reads a slope's lean by WORLD3D.relief.shade. sink: how far under that its water lies there (bed3):
   the vertex that much lower, its picture still read at its lift (its attribute sink: View3D relief). rise: how far its highest
   point stands over its lowest) */
function relief(X,Y,w,h,step,ht,sink){const nx=Math.ceil(w/step),ny=Math.ceil(h/step),n=(nx+1)*(ny+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),sk=new Float32Array(n),idx=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=X+Math.min(w,i*step),y=Y+Math.min(h,j*step),k=j*(nx+1)+i,s=sk[k]=sink?sink(x,y):0;pos[k*3]=x;pos[k*3+1]=ht(x,y)-s;pos[k*3+2]=y;uv[k*2]=(x-X)/w;uv[k*2+1]=1-(y-Y)/h}
  // (each square cut along the corners nearer in height: a bank or a cliff aslant runs straight, where one cut for all made it a saw's edge)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1,H=k=>pos[k*3+1];if(Math.abs(H(a)-H(c+1))<Math.abs(H(a+1)-H(c)))idx.push(a,c,c+1,a,c+1,a+1);else idx.push(a,c,a+1,a+1,c,c+1)}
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
const depAt=(x,y)=>typeof WorldGround!=='undefined'?WorldGround.unproject(x,y).y:y;
/* (the water's bed (the owner, 2026-12-15: "the river should have its depth?", then "Go"): how far under its banks the water lies
   at map px (x, y), game px: none on land; where its chunk is painted wet (rec.wet: a river, a lake, the sea, a moat; ice too) none
   for the first WORLD3D.bed.ramp[0] px from the drawn bank (rec.shd: its foam stays on the bank's edge), then down to bed.deep by
   ramp[1] px out. By its distance, not wet or dry: the land's vertices are step px apart, and a bank cut at them was a saw's edge.
   The 2D map paints water level with its banks; here the banks stand over it) */
function bed3(x,y){const K=WORLD3D.bed;if(!K.deep||typeof WorldArt==='undefined'||!(x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE))return 0;x=Math.floor(x);y=Math.floor(y);
  const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);if(!c||!c.wet||!c.shd)return 0;const i=(y-cy*CHUNK)*c.cv.width+x-cx*CHUNK;
  return c.wet[i]?K.deep*Math.min(1,Math.max(0,(c.shd[i]-K.ramp[0])/(K.ramp[1]-K.ramp[0]))):0}
// (where one walking at map px (x, y) stands off his ground in 3D, [east, up] px: on a bridge as the 2D map shifts him onto its deck
//  (worldways.js bridgeShift, render.js drawMover); else down with the water he wades)
const STAND3=[0,0];
function stand3(x,y){const s=typeof bridgeShift==='function'?bridgeShift(x,y):null;STAND3[0]=s?s[0]:0;STAND3[1]=(s?-s[1]:0)-(s&&s[2]?0:bed3(x,y));return STAND3}
// (how high a thing standing at map px (x, y) stands in 3D: its ground's lift, as liftDraw lifts it on the 2D map, down with its water)
const up3=(x,y)=>(typeof liftAt==='function'?liftAt(x,y):0)-bed3(x,y);
// (how the entry the 3D view is drawing stands off where the 2D map has it, for a mark queued over it (the owner, 2026-12-15, of what was
//  left: "do those remaining"): [east, up the screen, up its foot] px: its ground's lift, a bridge's deck, the water's bed (world3d.js
//  figures). All 0 outside it: the 2D map puts these in its context's transform (liftDraw, drawMover))
const STOOD3=[0,0,0];

// Painted chunks become meshes in camera order. Under3D covers land still waiting for a mesh.
class Ground3D{
  constructor(V){this.V=V;this.planes=new Map();this.trees=new Trees3D(V);this.stumps=null;this.plants=null}
  sync(){
    const A=WorldArt,cols=A.cols,sf=WORLD3D.under.soft,want=new Set();
    const tick=CHEAT.noFog||!VIEW_SEEN.on?-1:seenTick;
    let left=A.liveOk?WORLD3D.terrainBuilds:Infinity;
    for(const k of A.view){
      const rec=A.chunks.get(k);if(!rec)continue;
      const cx=k%cols,cy=Math.floor(k/cols),[X,Y,w,h]=A.rect(cx,cy);
      if(tick!==-1&&!seenAny(X-sf,Y-sf,X+w+sf,Y+h+sf))continue;
      const north=cy>0?A.chunks.get(k-cols)||null:null;
      let p=this.planes.get(k);
      if(p&&p.rec!==rec){this.drop(k);p=null}
      if(!p&&left<=0)continue;
      if(left>0&&(!p||p.nrec!==north)){
        left--;
        if(p)this.drop(k);
        p=this.build(rec,north,X,Y,w,h);
        this.planes.set(k,p)
      }
      want.add(k);
      // A neighbour may have finished painting since this mesh sampled its boundary.
      const south=cy<A.rows-1,east=cx<cols-1;
      const ed=[south&&A.chunks.get(k+cols)||null,east&&A.chunks.get(k+1)||null,south&&east&&A.chunks.get(k+cols+1)||null];
      if(!p.ed||ed.some((e,i)=>e!==p.ed[i])){
        if(p.ed){
          const g=relief(X,Y,w,h,WORLD3D.step,liftAt,bed3);
          p.mesh.geometry.dispose();p.mesh.geometry=g;hillCasts(p.mesh)
        }
        p.ed=ed
      }
      if(p.solids.length&&p.tick!==tick){this.scenery(p,tick===-1);p.tick=tick}
      if(!p.seen)this.treeView=null;
      p.seen=true
    }
    for(const [k,p] of this.planes)if(!want.has(k)){
      if(p.seen)this.treeView=null;
      p.seen=false;
      if(this.planes.size>40)this.drop(k)
    }
  }
  build(rec,nrec,X,Y,w,h){
    const T=THREE,V=this.V,L=Ground3D.laid(rec,nrec,X,Y,w,h),R={X,Y,w,h,N:L.N};
    const tex=V.tex(L.pic),sh=Ground3D.heights(L.shown,w,h+L.N,V.r?.capabilities?.isWebGL2),fill=Ground3D.fill(L.fill,L.fw,L.fh);
    const geo=relief(X,Y,w,h,WORLD3D.step,liftAt,bed3);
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
      key=[b.x,b.y,b.w,b.h,far,all?-1:seenTick,S?cell((S.x0+S.x1)/2)+':'+cell((S.y0+S.y1)/2):'',R<Infinity?cell(m.x)+':'+cell(m.y)+':'+Math.round(R):''].join();
    if(key===this.treeView)return;
    this.treeView=key;
    const trees=this.trees,coarse=R<Infinity&&far;
    trees.begin();this.stumps?.begin();this.plants?.begin();
    for(const p of this.planes.values())if(p.seen&&p.forest?.length){
      const r=p.rec.fr||1;
      for(const o of p.forest){
        const {x,y}=o;
        if(x<b.x||x>b.x+b.w||y<b.y||y>b.y+b.h||!all&&!seenAt(x,y))continue;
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
        trees.add(o.tree,x,y,up3(x,y),(o.ay-2)/r,1,coarse)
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
  static laid(rec,nrec,X,Y,w,h){const N=Math.ceil(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/2)+1,H=h+N,src=o=>o.fcv&&o.fr>1?o.fcv:o.cv,fr=rec.fcv&&rec.fr>1?rec.fr:1;
    const pic=mkcv(w*fr,H*fr),g=pic.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src(rec),0,0,w*fr,h*fr,0,N*fr,w*fr,h*fr);
    if(nrec){const s=src(nrec),k=s.width/w;g.drawImage(s,0,s.height-N*k,w*k,N*k,0,0,w*fr,N*fr)}
    for(const o of [rec,nrec])if(o?.logGround&&o.fr===fr){
      terrainPatches(o.props,o.logGround.width,(p,u,v,sw,sh)=>{
        const [x,y]=p.bake,dy=y+N*fr-(o===rec?0:o.fcv.height);
        if(dy+sh>0)g.drawImage(o.logGround,u,v,sw,sh,x,dy,sw,sh)
      })
    }
    const shown=new Uint8Array(w*H),row=(o,j,s)=>{const D=o.dep,b=(s-Y+N)*w,e=j*w;if(!D)return;for(let x=0;x<w;x++){const d=D[e+x];shown[b+x]=d<0?255:d-s>249?249:d<s?0:d-s}};
    for(let s=Y-N;s<Y+h;s++){const j=s-Y;if(j>=0)row(rec,j,s);else if(nrec&&j>=-nrec.cv.height)row(nrec,nrec.cv.height+j,s);else shown.fill(250,(s-Y+N)*w,(s-Y+N+1)*w)}
    // (the fill a px each 2 game px: what only shows behind a ridge needs no finer; 20 to 56 ms a chunk a game px each, 2026-12-14)
    const c=mkcv(w,H),cg=c.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(pic,0,0,w,H);const P=new Uint32Array(cg.getImageData(0,0,w,H).data.buffer),fw=w>>1,fh=h>>1,n0=fw*fh,
      fill=new Uint8Array(n0*4),F=new Uint32Array(fill.buffer),q=new Int32Array(n0),done=new Uint8Array(n0),LI=rec.lift,lf=rec.fr||1,A=0xff000000;let n=0;
    for(let v=0;v<fh;v++)for(let u=0;u<fw;u++){const x=2*u,y=2*v,L=LI?LI[y*w+x]/lf:0,j=Math.round(y+N-L);if(j<0||j>=H)continue;const s=shown[j*w+x];if(s!==255&&Math.abs(s-L)>2)continue;const i=v*fw+u;F[i]=P[j*w+x]|A;done[i]=1;q[n++]=i}
    // (behind a ridge: the nearest that shows, one step at a time out from all that show)
    let left=n0-n;const go=(b,i)=>{if(!done[b]){done[b]=1;F[b]=F[i];q[n++]=b;left--}};
    for(let a=0;a<n&&left>0;a++){const i=q[a],u=i%fw;if(u>0)go(i-1,i);if(u<fw-1)go(i+1,i);if(i>=fw)go(i-fw,i);if(i+fw<n0)go(i+fw,i)}
    return{pic,shown,fill,fw,fh,N}}
  // The ground shader reads only red. WebGL 1 needs the expanded texture.
  static heights(d,w,h,red){
    const T=THREE,t=new T.DataTexture(red?d:Ground3D.rgba(d),w,h,red?T.RedFormat:T.RGBAFormat);
    t.needsUpdate=true;return t
  }
  static fill(d,w,h){
    const T=THREE,t=new T.DataTexture(d,w,h);
    t.magFilter=t.minFilter=T.LinearFilter;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t
  }
  static rgba(d){const o=new Uint8Array(d.length*4);for(let i=0;i<d.length;i++)o[i*4]=d[i];return o}
  static solid(rec,o){return o.s&&(o.kind==='rock'||o.kind==='log'&&(!o.bake||rec.logGround))}
  scenery(p,all){
    const list=all?p.solids:p.solids.filter(o=>seenAt(o.x,o.y));
    if(p.count===list.length)return;
    p.count=list.length;
    if(p.solid){this.V.scene.remove(p.solid);dropMesh(p.solid)}
    const batch=new PropBatch3D(),k=1/(p.rec.fr||1);
    for(const o of list){
      const {x,y,s}=o,up=up3(x,y),clim=CLIMS[terClimate(Math.floor(x),Math.floor(y))];
      if(o.kind==='rock')batch.rock(x,y,up,(s.width-4)*k,(s.height-4)*k,clim);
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

/* The bridges as they stand (the 2D map draws each as one picture over its water: worldways.js bridgePic; the 3D map drew none, its
   entry has no place of its own): each one's deck at its height (bridgeH: its level, its stairs and its cart way down to each
   bank), its rails up from its long edges and its sides down to the land or the water under them. Every point of it reads the
   bridge's picture where the 2D map draws a point that high ((x, y - up)): so its deck and the face under its south edge are the
   picture's own, facing north the 2D map's bridge px for px; its other sides take the picture's stone or timber. Its picture is
   made as it comes into view (bridgeEnts, World3D figures); made again (its land painted), it is laid again */
class Bridges3D{
  constructor(V){this.V=V;this.made=new Map();this.plan=null}
  sync(x0,y0,x1,y1){const P0=WorldArt.plan,sc=this.V.scene;if(P0!==this.plan){for(const b of [...this.made.keys()])this.drop(b);this.plan=P0}
    for(const b of P0&&waysOf(P0).bridges||[]){const q=b.pic;let m=this.made.get(b);if(m&&m.q!==q){this.drop(b);m=null}if(!q||q.none||!b.pr)continue;
      const e=b.L/2+b.hw+WORLD_WAYS.bridge.reach*2+8,on=b.mx+e>x0&&b.mx-e<x1&&b.my+e>y0&&b.my-e<y1;
      if(!m&&on){m={q,mesh:this.build(b,q)};this.made.set(b,m);sc.add(m.mesh)}
      if(m)m.mesh.visible=on&&seenAny(b.mx-b.L/2,b.my-b.L/2,b.mx+b.L/2+1,b.my+b.L/2+1)}}
  drop(b){const m=this.made.get(b);if(!m)return;this.V.scene.remove(m.mesh);for(const c of m.mesh.children)dropMesh(c);dropMesh(m.mesh);this.made.delete(b)}
  // (b's mesh: t along it and v across in its picture's fine px, as bridgePic lays it; a point at map px (x, y), up px high, reads
  //  the picture where a point uh high is drawn, its edges' half a fine px in (the picture's last px there); all of it
  //  WORLD3D.bridge.under px low, so who walks its deck stands clear of it)
  build(b,q){const T=THREE,V=this.V,p=b.pr,r=p.r,LEN=p.hi-p.lo,hw=Math.round(b.hw*r),cw=Math.min(p.cw,hw),nx=-b.uy,ny=b.ux,W=q.cv.width/r,H=q.cv.height/r,K=WORLD3D.bridge,
      pos=[],uv=[],idx=[],ts=[],at=(t,v)=>[b.mx+(b.ux*(t+p.lo)+nx*v)/r,b.my+(b.uy*(t+p.lo)+ny*v)/r],
      pt=(t,v,up,uh=up)=>{const [x,y]=at(t,v),[px,py]=at(Math.min(LEN-.5,Math.max(.5,t)),Math.min(hw-.5,Math.max(.5-hw,v)));pos.push(x,up-K.under,y);uv.push((px-q.x)/W,1-(py-uh-q.y)/H);return pos.length/3-1},
      strip=rows=>{for(let i=0;i<rows.length-1;i++)for(let j=0;j<rows[i].length-1;j++){const a=rows[i][j],c=rows[i+1][j],d=rows[i][j+1];idx.push(a,c,d,d,c,rows[i+1][j+1])}};
    for(let t=0;t<LEN;t+=r)ts.push(t);ts.push(LEN);
    // its deck: the stairs' strips and the cart way between them
    for(const vs of cw<hw?[[-hw,-cw-.01],[-cw,cw],[cw+.01,hw]]:[[-hw,hw]])strip(ts.map(t=>vs.map(v=>pt(t,v,bridgeH(p,t,v)/r))));
    // its long sides: the rail over its edge, its face down to what lies under it, and on down to its water's bed. The side facing
    // south is the picture's own px; the others (both, of one running north and south) the picture has no px of: its side seen
    // square on (bridgePic's side: its rail, beam, piers and arches or piles, open between them), a mesh of its own on it
    const S=q.side,sp=[],su=[],si=[],SW=S?S.cv.width:1,SN=S?S.cv.height:1,
      st=(t,v,up)=>{const [x,y]=at(t,v);sp.push(x,up-K.under,y);su.push(Math.min(SW-.5,Math.max(.5,t+.5))/SW,1-Math.min(SN,Math.max(0,S.top-up*r))/SN);return sp.length/3-1};
    for(const v of [-hw,hw]){
      if(!S||v*ny>hw*K.south){strip(ts.map(t=>{const [x,y]=at(t,v),h=bridgeH(p,t,v)/r,g=Math.min(h,liftAt(x,y));return [pt(t,v,h+K.rail),pt(t,v,h),pt(t,v,g),pt(t,v,g-bed3(x,y),g)]}));continue}
      const rows=ts.map(t=>{const [x,y]=at(t,v),h=bridgeH(p,t,v)/r;return [st(t,v,S.top/r),st(t,v,Math.min(h,liftAt(x,y))-bed3(x,y))]});
      for(let i=0;i<rows.length-1;i++){const [a,d]=rows[i],[c,e]=rows[i+1];si.push(a,d,c,c,d,e)}}
    // its piers' cutwaters (the owner, 2026-12-15: "enhance still rough things": a bridge running north and south had flat piers in
    // its sides): out of each side at each pier bridgePic points (its cut), a wedge from its cap under the beams down to its water's
    // bed, in its side's own stone (the pier's columns of its side's picture), its cap the beam's cap
    const Q=q.cut;
    if(S&&Q)for(const t0 of Q.at)for(const sg of [-1,1]){const v0=sg*hw,tu=Math.max(.5,Q.pw-.5),top=Q.top/r,
        cq=(t,v,up,u,hu=up*r)=>{const [x,y]=at(t,v);sp.push(x,up-K.under,y);su.push(Math.min(SW-.5,Math.max(.5,u+.5))/SW,1-Math.min(SN-.5,Math.max(.5,S.top-hu+.5))/SN);return sp.length/3-1},
        low=(t,v)=>{const [x,y]=at(t,v);return Math.min(top,liftAt(x,y))-bed3(x,y)},hd=Math.round(bridgeH(p,t0,v0));
      for(const [ta,va,ua,tb,vb,ub] of [[t0-Q.half,v0,t0-tu,t0,v0+sg*Q.out,t0],[t0,v0+sg*Q.out,t0,t0+Q.half,v0,t0+tu]]){
        const a=cq(ta,va,top,ua),c=cq(tb,vb,top,ub),d=cq(ta,va,low(ta,va),ua),e=cq(tb,vb,low(tb,vb),ub);si.push(a,d,c,c,d,e)}
      si.push(cq(t0-Q.half,v0,top,t0,hd),cq(t0+Q.half,v0,top,t0,hd),cq(t0,v0+sg*Q.out,top,t0,hd))}
    const mat=cv=>V.veiled(new T.MeshLambertMaterial({map:V.tex(cv),side:T.DoubleSide,alphaTest:.5})),
      mk=(pos,uv,idx,cv)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
        const m=new T.Mesh(geo,mat(cv));m.castShadow=m.receiveShadow=true;return m},mesh=mk(pos,uv,idx,q.cv);
    if(si.length)mesh.add(mk(sp,su,si,S.cv));return mesh}
}

/* What lies flat on the ground, as the 2D map's passes flat and splashes draw it, on one sheet a little wider than the view, laid just
   over the ground: the realms' tint, the tracks, the estates' fields and yards (kept: made again as the view moves on, or after a
   while), and over them each frame the ground's life: the grass in the wind (terrainEnts), the water's glints and the fish
   (drawEnv 0), the ripples and the flyers' shadows (ambientFlat), at the scene's fine px */
class Flat3D{
  // (its picture laid on each chunk's land as it stands, by the land's own material: V.flatMap over V.flatR, View3D relief)
  // (paint: the ground's life counted as it is drawn (PaintCount); lit: the texture holds some of it)
  constructor(V){this.V=V;this.kept=mkcv(64,64);this.cv=mkcv(64,64);this.tex=V.flatMap.value=V.tex(this.cv);this.at=null;this.c=null;this.t=0;this.lt=0;this.grass=new Grass3D(V);this.stand=new Stand3D(V);this.paint=new PaintCount();this.lit=false}
  // (B: the box the camera sees (View3D seen); the kept part made again too when the view leaves the box it was made for)
  /* (between its makings sent to the graphics chip only when the ground's life painted on it, now or the last time it was sent: the
     owner's phone, 2026-12-18, standing in a meadow, where the grass stands as cards and nothing is painted on the sheet: 448 by
     540 px of it were copied and sent ten times a second all the same) */
  sync(F,B){const cam=F.cam,FL=WORLD3D.flat,now=performance.now(),r=typeof sceneRes==='function'?sceneRes():1,K=this.kept,was=ctx,vw=VW,vh=VH,k=this.kb,Z=this.paint;
    const made=!k||Math.hypot(cam.x-this.at.x,cam.y-this.at.y)>=FL.move||now-this.t>=FL.ms||B.x<k.x||B.y<k.y||B.x+B.w>k.x+k.w||B.y+B.h>k.y+k.h;
    if(!made&&now-this.lt<World3D.pace.get('life'))return;this.lt=now;const w=made?B.w:k.w,h=made?B.h:k.h;
    if(made){this.at={x:cam.x,y:cam.y};this.t=now;this.kb=B;this.c={x:B.x,y:B.y};
      if(K.width!==w||K.height!==h){K.width=w;K.height=h}const g=K.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
      ctx=g;VW=w;VH=h;this.stand.begin();LOT_STAND.to=this.stand;try{drawLand(this.c,'tint');if(MapCam.shows('tracks'))drawTracks(this.c);drawEstates(this.c,F.V)}catch(e){}finally{ctx=was;VW=vw;VH=vh;LOT_STAND.to=null}this.stand.end()
      this.V.flatR.value.set(this.c.x,this.c.y,w,h)}
    const c=this.c,W=w*r,H=h*r;let whole=made;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;this.tex.dispose();whole=true}
    const g=this.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(K,0,0,W,H);g.setTransform(r,0,0,r,0,0);
    // (the sites' yards, queued as their entries drew: World3D yard; a change in them uploaded whole)
    {const Y=World3D.yards||[],sig=Y.map(q=>Math.round(q.x)+','+Math.round(q.y)).join(';');for(const q of Y)g.drawImage(q.cv,q.x-c.x,q.y-c.y,q.w,q.h);if(sig!==this.ysig){this.ysig=sig;whole=true}}
    ctx=Z.on(g);VW=w;VH=h;const life=MapCam.shows('life'),S=yourSight(F.V);TGRASS.stand=this.grass;
    // (the flyers' shadows only in your sight, as the 2D map shows them: out of it the fog lays the land as you remember it)
    try{if(typeof viewSeen==='function')viewSeen(c);if(life&&!F.fight)drawSafe(drawEnv,c,F.V,0);drawSafe(terrainEnts,[],c);
      if(life){g.save();g.beginPath();for(const e of S.eyes){g.moveTo(e.x-c.x+e.r,e.y-c.y);g.arc(e.x-c.x,e.y-c.y,e.r,0,2*Math.PI)}g.clip();drawSafe(ambientFlat,c);g.restore()}}
    finally{ctx=was;VW=vw;VH=vh;TGRASS.stand=null}
    this.grass.end(r>1);const lit=Z.n>0;if(whole||(lit||this.lit)&&!this.part(S,c,r,W,H))this.tex.needsUpdate=true;this.lit=lit}
  // (between its makings only the part of the sheet round your sight uploaded (WORLD3D.flat live): the ground's life moves only there
  //  (fog.js VIEW_SEEN: land out of your sight drawn still, the flyers' shadows not at all), so the rest is as last uploaded. false:
  //  it is most of the sheet (uploaded whole). Copied to a sheet of its own size, then into the texture (flipped: its rows from the foot)
  part(S,c,r,W,H){const L=WORLD3D.flat.live,p=L.pad,x0=Math.max(0,Math.floor((S.x0-S.rm-p-c.x)*r)),y0=Math.max(0,Math.floor((S.y0-S.rm-p-c.y)*r)),
      x1=Math.min(W,Math.ceil((S.x1+S.rm+p-c.x)*r)),y1=Math.min(H,Math.ceil((S.y1+S.rm+p-c.y)*r)),w=x1-x0,h=y1-y0;
    if(w<=0||h<=0)return true;if(w*h>L.most*W*H)return false;
    const b=this.bit||(this.bit={cv:mkcv(w,h),v:new THREE.Vector2()});if(!b.tex)b.tex=new THREE.Texture(b.cv);if(b.cv.width!==w||b.cv.height!==h){b.cv.width=w;b.cv.height=h}
    const g=b.cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(this.cv,x0,y0,w,h,0,0,w,h);this.V.r.copyTextureToTexture(b.v.set(x0,H-y1),b.tex,this.tex);return true}
}

/* A fight on the map's ground marks: what drawBattle lays flat on its field (render.js fieldFlat: the rings under the selected, the
   order paths, a shooter's reach, dust and shockwaves), on a sheet of their own over the flat one and under everyone standing,
   as drawn (not lit: marks, read by night too): the flat sheet's material reads it last (View3D relief: marks over markR). The
   owner, 2026-12-16: "Make unit highlight below characters": they were played over the 3D picture, so over the men. Drawn
   again as often as the ground's life is */
class Marks3D{
  constructor(V){this.V=V;this.cv=mkcv(4,4);this.tex=V.marks.value=V.raw(this.cv);this.tex.magFilter=this.tex.minFilter=THREE.NearestFilter;this.lt=0;this.on=false}
  // (a fight's box in the map's picture, its corner (x, y) and s px a side, up as far as its ground may lift what is drawn, within
  //  the flat sheet's k; null: none of it. Pure)
  static box(x,y,s,k,up){const x0=Math.max(k.x,Math.floor(x)),y0=Math.max(k.y,Math.floor(y)-up),x1=Math.min(k.x+k.w,Math.ceil(x+s)),y1=Math.min(k.y+k.h,Math.ceil(y+s));return x1>x0&&y1>y0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null}
  // (k: the flat sheet's box. true: the marks are on it, and drawBattle lays none over the picture)
  sync(k){const M=WORLD3D.marks,w=M.on&&G.mode==='battle'&&B&&B.world,R=w&&k?Marks3D.box(w.x0,w.y0,BW/w.scale,k,M.up):null,U=this.V.markR.value;
    if(!R){if(this.on){this.on=false;U.set(0,0,0,0)}return false}
    const now=performance.now();if(this.on&&now-this.lt<World3D.pace.get('life'))return true;this.lt=now;
    const r=M.res,W=R.w*r,H=R.h*r,c=this.cv,z=r/w.scale,was=ctx;if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.tex.dispose()}
    const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(z,0,0,z,(w.x0-R.x)*r,(w.y0-R.y)*r);
    CAM_WIDE={x:(R.x-w.x0)*w.scale,y:(R.y-w.y0)*w.scale,w:R.w*w.scale,h:R.h*w.scale,z:bcam().z};ctx=g;
    try{g.save();w.clipSight();fieldFlat(false,'flat');g.restore()}catch(e){console.warn('3D view: marks',e)}finally{ctx=was;CAM_WIDE=null}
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
    else{const v=O.v,off=v-F.V,tn=v*.1,far=tn+Math.abs(off)+1,gy=typeof liftGround==='function'?(x,y)=>liftGround(x,y).y:(x,y)=>y;
      for(let j=0;j<R;j++){const y=(r0+j+.5)*cs;for(let i=0;i<C;i++){const x=(c0+i+.5)*cs,Y=gy(x,y);d[(j*C+i)*4]=Math.round(255*wfogDark(S.edge(x,Y,far)-off,wfogAt(O,x,Y),tn))}}}
    this.tex.needsUpdate=true}
}
