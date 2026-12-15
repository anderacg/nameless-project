'use strict';
// (a module's instances left out of a frame when none is in the view: their bounds as placed (a piece unseen later shrinks inside them);
//  drawn always where the library cannot bound them)
function cullBy(I){if(typeof I.computeBoundingSphere==='function'){I.computeBoundingSphere();I.frustumCulled=true}else I.frustumCulled=false}

/* (a model's faces laid in 3D (engine/model.js px.F: each its corners P [x, ground, up], its texels' frame O, eu, ev, su, uo): each
   face's own rectangle of texels packed in rows on one sheet, each texel coloured by col(face, u, v) ([r, g, b, a]; a 254: a
   window's, lit at night on the sheet wm), each corner where at(P, face) puts it in the scene. {geo, sheet, wm} */
function facesMesh(faces,col,at){const T=THREE;
  const rects=faces.map(f=>{const loc=f.P.map(P=>{const d=P.map((v,i)=>v-f.O[i]),dt=a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2];return[dt(f.eu)*f.su+(f.uo||0),dt(f.ev)]}),us=loc.map(t=>t[0]),vs=loc.map(t=>t[1]),
    u0=Math.floor(Math.min(...us)),v0=Math.floor(Math.min(...vs));return{f,loc,u0,v0,w:Math.max(1,Math.ceil(Math.max(...us))-u0),h:Math.max(1,Math.ceil(Math.max(...vs))-v0)}});
  const S=Math.min(2048,Math.max(64,1<<Math.ceil(Math.log2(Math.sqrt(rects.reduce((s,r)=>s+(r.w+2)*(r.h+2),0))*1.25+8))));let ax=1,ay=1,row=0;
  for(const r of rects){if(ax+r.w+2>S){ax=1;ay+=row+2;row=0}row=Math.max(row,r.h);r.ax=ax;r.ay=ay;ax+=r.w+2}
  const H=Math.min(4096,1<<Math.ceil(Math.log2(ay+row+2))),img=new ImageData(S,H),win=new ImageData(S,H),D=img.data,Wd=win.data;let lit=false;
  for(const r of rects){if(r.ay+r.h+1>H)continue;for(let j=-1;j<=r.h;j++)for(let i=-1;i<=r.w;i++){const c=col(r.f,r.u0+.5+Math.max(0,Math.min(i,r.w-1)),r.v0+.5+Math.max(0,Math.min(j,r.h-1))),o=((r.ay+j)*S+r.ax+i)*4;
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=c[3]===0?0:255;if(c[3]===254){Wd[o]=255;Wd[o+1]=180;Wd[o+2]=80;lit=true}Wd[o+3]=255}}
  const pos=[],uv=[],idx=[];
  for(const r of rects){const f=r.f,first=pos.length/3;
    f.P.forEach((P,i)=>{pos.push(...at(P,f));uv.push((r.ax+r.loc[i][0]-r.u0)/S,1-(r.ay+r.loc[i][1]-r.v0)/H);if(i>=2)idx.push(first,first+i-1,first+i)})}
  const sheet=mkcv(S,H);sheet.getContext('2d').putImageData(img,0,0);let wm=null;if(lit){wm=mkcv(S,H);wm.getContext('2d').putImageData(win,0,0)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  return{geo,sheet,wm}}

/* The holdings' walls, towers and gates: each piece of a ring that is a module's picture (gfx/scenedraw.js DefenceArt: its model kept
   on it, R) laid as that model's faces, coloured as its picture paints them where it shows them (its snow, its doors, its banners'
   cloth) and as the model's own texels where it hides them (its back, its north faces); one mesh a module, stood wherever the ring
   puts it (an instance each), as high as its piece's lift. Portal3D makes the openings and frames. Flags and the moat's lap stay
   pictures. A ring made again when its picture is (TownWall art) */
class Walls3D{
  constructor(V,U){this.V=V;this.U=U;this.rings=new Map();this.laid=new Set();this.mods=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set();this.laid.clear();let made=0;
    for(const t of TOWNS){const r=typeof TownWall!=='undefined'&&TownWall.of(t);if(!r||t.x<x0-500||t.x>x1+500||t.y<y0-500||t.y>y1+500)continue;seen.add(t);
      let A;try{A=TownWall.art(t,r)}catch(e){continue}let o=this.rings.get(t);if(o&&o.A!==A){this.drop(t);o=null}
      if(!o){if(made>=1)continue;made++;o=this.make(A);this.rings.set(t,o)}
      const B=o.bands,on=q=>(B.get(q)||[q]).every(p=>seenTile(p.tx,p.ty));for(const [g,list] of o.groups){const m=new THREE.Matrix4();list.forEach((q,i)=>{const s=on(q)?1:0;m.makeScale(s,s,s);m.setPosition(q.x-q.mod.dx/2,Walls3D.up(B,q),q.y-q.mod.dy/2);g.setMatrixAt(i,m);if(s)for(const p of B.get(q)||[q])this.laid.add(p)});g.instanceMatrix.needsUpdate=true}}
    for(const t of [...this.rings.keys()])if(!seen.has(t))this.drop(t)}
  has(q){return Portal3D.overlay(q)||this.laid.has(q)}
  drop(t){const o=this.rings.get(t);if(o)for(const [g,L] of o.groups){this.V.scene.remove(g);g.dispose();if(L[0].mod.own){g.geometry.dispose();g.material.map.dispose();g.material.dispose()}}this.rings.delete(t)}
  /* (a ring's pieces with a model, a mesh a module, an instance a piece; peacetime's: none cut away for a fight. A cut corner's
     strips (mod.band): one instance of its corner's model by its first strip, the rest laid with it (bands: the first's strips)) */
  make(A){const by=new Map(),bands=new Map(),lead=new Map();for(const q of A)if(q.mod&&q.mod.R&&!q.room&&!q.crest&&!Portal3D.overlay(q)){const b=q.mod.band;
      if(b){if(lead.has(b)){bands.get(lead.get(b)).push(q);continue}lead.set(b,q);bands.set(q,[q])}const k=q.mod.own?b:q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const groups=new Map(),m=new THREE.Matrix4();for(const list of by.values()){const d=list[0].mod,M=this.mod(d.R,!!d.band,d.own);if(!M)continue;const g=new THREE.InstancedMesh(M.geo,M.mat,list.length);g.castShadow=g.receiveShadow=true;
      list.forEach((q,i)=>{m.makeTranslation(q.x-q.mod.dx/2,Walls3D.up(bands,q),q.y-q.mod.dy/2);g.setMatrixAt(i,m)});cullBy(g);this.V.scene.add(g);groups.set(g,list)}
    return{A,groups,bands}}
  // (a piece's lift: a cut corner's its strips' mean)
  static up(B,q){const L=B.get(q);return L?Math.round(L.reduce((s,p)=>s+p.up,0)/L.length):q.up}
  // (a module's mesh: its faces, at a game px two of its picture's each way; its texels as painted where its picture shows that face)
  //  (a cut corner's (aslant) its own parts only, the d's: not the walls it joins for its outline's sake; one with a part fallen
  //   (own: what of it stands, scenedraw.js DefenceArt strips') its own mesh, not kept, its texels elsewhere none)
  mod(R,aslant,own){let M=!own&&this.mods.get(R);if(M)return M;const I=R.I,N=R.N,F=I.F,D=R.D,ix=new Map(F.map((f,k)=>[f,k])),faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3&&(!aslant||/^d/.test(f.part||'')));if(!faces.length)return null;
    const col=(f,u,v)=>{if(f.portal)return Portal3D.color(f,u,v);const a=(u-(f.uo||0))/f.su,Q=[0,1,2].map(i=>f.O[i]+f.eu[i]*a+f.ev[i]*v),x=Math.floor(R.ox+Q[0]),y=Math.floor(R.oy+Q[1]-Q[2]);
      if(own&&!own(Math.floor(Q[0]),Math.round(Q[1]),Q[2]))return[0,0,0,0];
      if(x>=0&&y>=0&&x<N&&y<N){const i=y*N+x;if(I.fi[i]===ix.get(f)&&D[i*4+3])return[D[i*4],D[i*4+1],D[i*4+2],255]}return PX.faceTexel({seed:7},f,u,v)};
    const {geo,sheet}=facesMesh(Portal3D.faces(R,faces),col,([x,gs,zz],f)=>[x/2,(zz+(f.prio||0)*.002)/2,gs/2]);
    M={geo,mat:this.V.veiled(new THREE.MeshLambertMaterial({map:this.V.tex(sheet),side:THREE.DoubleSide,alphaTest:own?.5:0}),this.U)};if(!own)this.mods.set(R,M);return M}
}

/* The holdings' buildings: each built lot its model's faces at the finer detail (lotModel), each face's own colours on a sheet of
   the lot's (PX.faceTexel), placed as the map places its picture (lotDrawBox, modelOffset), its heights as that picture draws them,
   a px a unit; its plan at its own true depth, from the picture's bottom edge (its lot's front) back: the picture lays the ground
   at half its depth (PX.MODEL_CAMERA.depth), so a building covers the front half of its lot there, and all of it as it stands
   (a round hall round at every turn; its side doors at its lot's middle, where the lanes go to them: world/lots.js); its windows
   lit at night. A few laid a frame */
// (a building's model as a mesh, its picture n px across with its top left at (x, y) as the 2D map draws it: lit, its windows a glow
//  by night (glowAt); under the veil U)
function modelMesh(V,m,x,y,n,U){const T=THREE,F=m&&m.px&&m.px.F,off=F&&modelOffset(m);if(!off)return null;const [ex,ey]=off,q=n/m.cell,D=PX.MODEL_CAMERA.depth,faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
  const {geo,sheet,wm}=facesMesh(faces,(f,u,v)=>PX.faceTexel(m,f,u,v),([X,gs,zz],f)=>[X*q,(zz+(f.prio||0)*.002)*q,gs*q/D]);
  const mat=V.veiled(new T.MeshLambertMaterial({map:V.tex(sheet),side:T.DoubleSide,emissiveMap:wm?V.tex(wm):null,emissive:wm?0xffe2b0:0,emissiveIntensity:0}),U),mesh=new T.Mesh(geo,mat);
  mesh.position.set(x+ex*q,0,y+(m.cell-(m.cell-ey)/D)*q);
  mesh.castShadow=mesh.receiveShadow=true;return mesh}
const glowAt=(mesh,a)=>{if(mesh&&mesh.material.emissiveMap)mesh.material.emissiveIntensity=a*WORLD3D.light.glow};
function dropMesh(mesh){mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.emissiveMap?.dispose();mesh.material.dispose()}
class Lots3D{
  constructor(V){this.V=V;this.lots=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set();let made=0;
    for(const t of TOWNS){if(!t.lots||t.x<x0-400||t.x>x1+400||t.y<y0-400||t.y>y1+400)continue;
      for(const l of t.lots){const X=l.x*TILE,Y=l.y*TILE,N=l.n*TILE;if(X>x1||X+N<x0||Y>y1||Y+N<y0)continue;seen.add(l);
        const on=l.st!=='building'&&(inSight(X+N/2,Y+N/2)||seenTile(l.x,l.y)||seenTile(l.x+l.n-1,l.y+l.n-1)),key=l.st+':'+l.k+':'+l.n+':'+(l.yaw|0);let o=this.lots.get(l);
        if(o&&o.key!==key){this.drop(l);o=null}
        if(!o&&on&&made<WORLD3D.lots){made++;o=this.make(t,l,key);this.lots.set(l,o||{key,mesh:null})}
        if(o&&o.mesh){o.mesh.visible=on;if(on)o.mesh.position.y=up3(X+N/2,Y+N-1)}}}
    for(const l of [...this.lots.keys()])if(!seen.has(l)&&this.lots.size>160)this.drop(l)}
  // (is its building laid in 3D: its entry on the map's list then draws only what is not the building: World3D figures)
  has(l){const o=this.lots.get(l);return !!(o&&o.mesh&&o.mesh.visible)}
  drop(l){const o=this.lots.get(l);if(o&&o.mesh){this.V.scene.remove(o.mesh);dropMesh(o.mesh)}this.lots.delete(l)}
  make(t,l,key){const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N);let m;try{m=lotModel(t,l,2)}catch(e){return null}
    const mesh=modelMesh(this.V,m,bx,by,bn);if(!mesh)return null;this.V.scene.add(mesh);return{key,mesh}}
  night(a){for(const o of this.lots.values())glowAt(o.mesh,a)}
}
