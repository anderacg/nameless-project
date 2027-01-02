'use strict';
// (a module's instances left out of a frame when none is in the view: their bounds as placed (a piece unseen later shrinks inside them);
//  drawn always where the library cannot bound them)
function cullBy(I){if(typeof I.computeBoundingSphere==='function'){I.computeBoundingSphere();I.frustumCulled=true}else I.frustumCulled=false}

/* (a model's faces laid in 3D (engine/model.js px.F: each its corners P [x, ground, up], its texels' frame O, eu, ev, su, uo): each
   face's own rectangle of texels packed in rows on one sheet, each texel coloured by col(face, u, v) ([r, g, b, a]; a 254: a
   window's, lit at night on the sheet wm), each corner where at(P, face) puts it in the scene. {geo, sheet, wm, wins: its windows
   (windowsOf), none where no texel is a window's} */
// (facesMeshSteps: the same a step at a time, some STEP_TEXELS of its sheet each, a generator (engine/model.js PX.runSteps): gfx/stillbake.js)
const STEP_TEXELS=1500;
function facesMesh(...a){return PX.runSteps(facesMeshSteps(...a))}
function* facesMeshSteps(faces,col,at,dress){const T=THREE;
  const rects=faces.map(f=>{const n=f.den||1,loc=f.P.map(P=>{const d=P.map((v,i)=>v-f.O[i]),dt=a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2];return[(dt(f.eu)*f.su+(f.uo||0))*n,dt(f.ev)*n]}),us=loc.map(t=>t[0]),vs=loc.map(t=>t[1]),
    u0=Math.floor(Math.min(...us)),v0=Math.floor(Math.min(...vs));return{f,loc,u0,v0,w:Math.max(1,Math.ceil(Math.max(...us))-u0),h:Math.max(1,Math.ceil(Math.max(...vs))-v0)}});
  const S=Math.min(2048,Math.max(64,1<<Math.ceil(Math.log2(Math.sqrt(rects.reduce((s,r)=>s+(r.w+2)*(r.h+2),0))*1.25+8))));let ax=1,ay=1,row=0;
  for(const r of rects){if(ax+r.w+2>S){ax=1;ay+=row+2;row=0}row=Math.max(row,r.h);r.ax=ax;r.ay=ay;ax+=r.w+2}
  const H=Math.min(4096,1<<Math.ceil(Math.log2(ay+row+2))),img=new ImageData(S,H),win=new ImageData(S,H),D=img.data,Wd=win.data;let lit=false,work=0;const due=r=>(work+=r.w*r.h)>STEP_TEXELS&&!(work=0);
  for(const r of rects){if(r.ay+r.h+1>H)continue;for(let j=-1;j<=r.h;j++)for(let i=-1;i<=r.w;i++){const n=r.f.den||1,c=col(r.f,(r.u0+.5+Math.max(0,Math.min(i,r.w-1)))/n,(r.v0+.5+Math.max(0,Math.min(j,r.h-1)))/n),o=((r.ay+j)*S+r.ax+i)*4;
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=c[3]===0?0:255;if(c[3]===254){Wd[o]=255;Wd[o+1]=180;Wd[o+2]=80;lit=true;if(i>=0&&j>=0&&i<r.w&&j<r.h)(r.g||(r.g=new Uint8Array(r.w*r.h)))[j*r.w+i]=1}Wd[o+3]=255}if(due(r))yield}
  if(dress)for(const r of rects){dress([r],D,S,H);if(due(r))yield}// (a building's relief and shade: gfx/build3d.js)
  const pos=[],uv=[],lee=[],laid=[],hung=new Map();// (hung: a door's leaves, each its faces' corners: gfx/doors3d.js)
  for(const r of rects){const f=r.f,first=pos.length/3;if(f.lee)lee.push([first,f.P.length,f.lee]);if(f.hung)hung.set(f.hung,[...hung.get(f.hung)||[],[first,f.P.length]]);
    const Q=f.P.map(P=>at(P,f));laid.push({P:Q,first});
    f.P.forEach((P,i)=>{pos.push(...Q[i]);uv.push((r.ax+r.loc[i][0]-r.u0)/S,1-(r.ay+r.loc[i][1]-r.v0)/H)})}
  const lod=Detail3D.order(laid),idx=lod.idx;lod.idx=null;// (its small parts last: gfx/detail3d.js)
  const sheet=mkcv(S,H);sheet.getContext('2d').putImageData(img,0,0);let wm=null;if(lit){wm=mkcv(S,H);wm.getContext('2d').putImageData(win,0,0)}
  const geo=new T.BufferGeometry();geo.userData.lod=lod;geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();if(hung.size)geo.userData.doors=Door3D.hung(hung,at);
  // (a floor under cover (f.lee: the way out of it on the plan, gfx/flaps3d.js): lit from its way out, not from the sky, so no snow lies on it)
  const N=geo.attributes.normal.array;for(const [a,n,[x,y]] of lee){const s=N[a*3+1]<0?-1:1;for(let i=a;i<a+n;i++){N[i*3]=s*x;N[i*3+1]=0;N[i*3+2]=s*y}}
  return{geo,sheet,wm,wins:lit?windowsOf(rects,at,pos):[]}}

/* (a model's windows as lamps (WORLD3D.light.win; rects: facesMesh's faces, g their window texels; at: where a point of the model
   is in its mesh; pos: the mesh's corners): each window (a face's window texels that touch) at its middle, out px before its face,
   its way out from the model's middle and down by dip; a face's windows within join px one; the most largest kept. Each {x, y, z:
   in the mesh, d: its way, s: its strength, a window of full texels 1} */
function windowsOf(rects,at,pos){const W=WORLD3D.light.win,all=[],c=[0,0,0],nv=pos.length/3;for(let i=0;i<pos.length;i++)c[i%3]+=pos[i]/nv;
  for(const r of rects){if(!r.g)continue;const f=r.f,w=r.w,h=r.h,g=r.g,C=f.P.map(P=>at(P,f)),n=[0,0,0],st=[];
    // (its face's normal: Newell's, over its corners as they stand)
    C.forEach((a,i)=>{const b=C[(i+1)%C.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])});const nl=Math.hypot(...n);if(nl<1e-9)continue;
    for(let i0=0;i0<w*h;i0++){if(g[i0]!==1)continue;let su=0,sv=0,k=0;g[i0]=2;st.push(i0);
      while(st.length){const j=st.pop(),x=j%w,y=(j-x)/w;su+=x;sv+=y;k++;for(const m of [x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(m>=0&&g[m]===1){g[m]=2;st.push(m)}}
      const a=(r.u0+.5+su/k-(f.uo||0))/f.su,v=r.v0+.5+sv/k,p=at([0,1,2].map(i=>f.O[i]+f.eu[i]*a+f.ev[i]*v),f),sg=(p[0]-c[0])*n[0]+(p[1]-c[1])*n[1]+(p[2]-c[2])*n[2]<0?-1/nl:1/nl;
      all.push({p,n:n.map(q=>q*sg),k})}}
  const out=[];for(const q of all.sort((a,b)=>b.k-a.k)){const o=out.find(o=>o.n[0]*q.n[0]+o.n[1]*q.n[1]+o.n[2]*q.n[2]>.9&&Math.hypot(o.p[0]-q.p[0],o.p[1]-q.p[1],o.p[2]-q.p[2])<W.join);
    if(!o){out.push({p:[...q.p],n:q.n,k:q.k});continue}const t=q.k/(o.k+q.k);for(let i=0;i<3;i++)o.p[i]+=(q.p[i]-o.p[i])*t;o.k+=q.k}
  return out.sort((a,b)=>b.k-a.k).slice(0,W.most).map(o=>{const d=[o.n[0],o.n[1]-W.dip,o.n[2]],dl=Math.hypot(...d)||1;
    return{x:o.p[0]+o.n[0]*W.out,y:o.p[1]+o.n[1]*W.out,z:o.p[2]+o.n[2]*W.out,d:d.map(v=>v/dl),s:Math.min(1,Math.sqrt(o.k/W.full))}})}
/* (a model's windows (wins: windowsOf) as the frame's lamps, into out from its nth: the model at P, k its size, a the darkness,
   steady, now and then a flicker (nightlights.js nlFlick, by id), reaching kr of win.reach. Returns the next free) */
function windowLamps(out,n,wins,P,k,a,id,kr=1){const W=WORLD3D.light.win,s=a*W.s,f=nlFlick(fireTime(),id);
  for(const w of wins){const o=out[n]||(out[n]={});n++;o.x=P.x+w.x*k;o.y=P.y+w.y*k;o.z=P.z+w.z*k;o.r=W.reach*k*kr;o.s=s*w.s;o.f=f;o.c=W.col;o.d=w.d}return n}

// The 2D plans use half-depth for lots and full depth for walls. Keep the source faces and their paint coordinates intact.
class Fort3D{
  static bounds(points){
    const range=i=>{const v=points.map(p=>p[i]);return [Math.min(...v),Math.max(...v)]};
    const [x,X]=range(0),[y,Y]=range(1),[z,Z]=range(2);
    return {x:(x+X)/2,y:(y+Y)/2,w:X-x,d:Y-y,z,h:Z-z}
  }
  // Wall towers have a single cap. Its eaves follow the shaft even when the picture flattens the leaf rings.
  static rise(height,span,cone){
    const K=WORLD3D.fort;
    return Math.max(height,span*(cone?K.spire:K.hip))
  }
  static cap(faces){
    const roof=faces.filter(f=>f.cls==='roof'&&f.rf);
    if(!roof.length)return null;
    const K=WORLD3D.fort,part=roof[0].part,cone=roof[0].rf.form==='cone';
    const shaft=faces.filter(f=>f.part===part&&f.cls==='wall');
    if(!shaft.length)return null;
    const b=this.bounds(shaft.flatMap(f=>f.P)),r=this.bounds(roof.flatMap(f=>f.P));
    if(!r.w||!r.d||!r.h)return null;
    const width=Math.max(r.w,b.w*(1+2*K.eave)),rise=this.rise(r.h,b.w,cone);
    return ([u,v,h])=>[b.x+(u-r.x)*width/r.w,b.y+(v-r.y)*width/r.d,r.z+(h-r.z)*rise/r.h]
  }
  static drum(faces,shaft){
    // The picture fills the joins with rectangular bands. In 3D the walks already reach the drum.
    const body=faces.filter(f=>f.part!=='tw');
    if(!body.some(f=>f.part==='tb'))return body;
    const {x,y,w}=this.bounds(shaft.map(f=>f.P[0]));
    const rim=w/2*Math.cos(Math.PI/shaft.length);
    return body.map(f=>{
      if(f.part!=='tb')return f;
      const P=f.P.map(([u,v,z])=>{
        if(!z)return [u,v,z];
        const k=rim/Math.hypot(u-x,v-y);
        return [x+(u-x)*k,y+(v-y)*k,z]
      });
      return {...f,P,source:f}
    })
  }
  // Taper the base of a stone wall to the course above. Use its own corners so adjoining tiles stay flush.
  static batter(faces){
    const shaft=faces.filter(f=>f.part==='t'&&f.round&&f.P[0][2]===0);
    if(shaft.length)return this.drum(faces,shaft);
    const decks=faces.filter(f=>f.part==='rw'&&f.cls==='top');
    if(decks.length!==2)return faces;
    const [foot,walk]=decks.sort((a,b)=>a.P[0][2]-b.P[0][2]);
    const rim=this.bounds(walk.P);
    return faces.filter(f=>f!==foot).map(f=>{
      if(f.part!=='rw'||f.cls!=='wall'||f.P[0][2]!==0)return f;
      const P=f.P.map(([x,y,z])=>z?[clamp(x,rim.x-rim.w/2,rim.x+rim.w/2),clamp(y,rim.y-rim.d/2,rim.y+rim.d/2),z]:[x,y,z]);
      return {...f,P}
    })
  }
  static faces(m,faces){
    const castle=m.type==='keep'||m.type==='citadel';
    if(!castle&&m.type!=='tower'&&m.type!=='gatehouse'&&!faces.some(f=>f.rf?.merlons))return faces;
    if(castle&&!m.yaw)faces=Site3D.crags(m,faces);
    const parts=new Map(),K=WORLD3D.fort;
    for(const f of faces){
      if(!parts.has(f.part))parts.set(f.part,[]);
      parts.get(f.part).push(f)
    }
    if(castle)this.turrets(parts);
    for(const [name,list] of parts){
      const deck=list.find(f=>f.cls==='floor'&&f.rf?.merlons);
      if(deck)this.crown(parts,name,deck);
      const roof=list.find(f=>f.cls==='roof'&&f.rf);
      if(roof?.rf.form==='hip'&&roof.rf.o!==0)this.pitch(list,K.hip);
      if(roof?.rf.form==='cone'&&['dt1','dt-1','lhl'].includes(name))this.pitch(list,K.spire)
    }
    return Array.from(parts.values()).flat()
  }
  static turrets(parts){
    const keep=parts.get('dj')?.find(f=>f.name==='dj.S'),K=WORLD3D.fort;
    if(!keep)return;
    // Scale each turret together with its parapet, about its own centre.
    // (The League's lighthouse is built at its own size: engine/build-vale.js lighthouse.)
    for(const name of ['dt-1','dt1']){
      const body=parts.get(name)?.filter(f=>f.cls==='wall');
      if(!body?.length)continue;
      const b=this.bounds(body.flatMap(f=>f.P));
      const k=Math.max(1,Math.min(K.maxWidth,keep.fw*K.turret/b.w));
      parts.set(name,parts.get(name).map(f=>({...f,P:f.P.map(([x,y,z])=>[b.x+(x-b.x)*k,b.y+(y-b.y)*k,z])})))
    }
  }
  static pitch(list,slope){
    const D=PX.MODEL_CAMERA.depth;
    const r=this.bounds(list.filter(f=>f.cls==='roof').flatMap(f=>f.P));
    if(!r.h)return;
    const rise=Math.max(r.h,Math.min(r.w,r.d/D)*slope);
    for(let i=0;i<list.length;i++){
      const f=list[i];if(f.cls!=='roof')continue;
      const P=f.P.map(([x,y,z])=>[x,y,r.z+(z-r.z)*rise/r.h]);
      if(P.length===4&&P[2][0]===P[3][0]&&P[2][1]===P[3][1])P.pop();
      list[i]={...f,P}
    }
  }
  // A continuous parapet with full corner blocks and the same number of gaps on opposite sides.
  static crown(parts,name,deck){
    const par=name+'.par',mer=name+'.mer',base=parts.get(par)?.[0],cap=parts.get(mer)?.[0];
    if(!base||!cap)return;
    parts.delete(par);parts.delete(mer);
    const D=PX.MODEL_CAMERA.depth,[a,b,,d]=deck.P,mat=base.mat,height=base.fh+cap.fh;
    const w=Math.hypot(b[0]-a[0],(b[1]-a[1])/D),l=Math.hypot(d[0]-a[0],(d[1]-a[1])/D);
    const p=new Portal3D(),t=Math.min(height*.55,w/5,l/5),z=a[2],h=z+height/2;
    p.point=(x,y,u)=>[a[0]+(b[0]-a[0])*x/w+(d[0]-a[0])*y/l,a[1]+(b[1]-a[1])*x/w+(d[1]-a[1])*y/l,u];
    const edge=(length,box,corners)=>{
      const pitch=height*WORLD3D.fort.merlonPitch,n=Math.max(2,Math.round(length/pitch)),block=length/(2*n-1);
      const start=corners?0:1;
      box(corners?0:t,corners?length:length-t,z,h);
      for(let i=start;i<n-start;i++)box(2*i*block,(2*i+1)*block,h,z+height)
    };
    for(const y of [0,l-t])edge(w,(x,X,z,Z)=>p.box(x,X,y,y+t,z,Z,mat),true);
    for(const x of [0,w-t])edge(l,(y,Y,z,Z)=>p.box(x,x+t,y,Y,z,Z,mat),false);
    parts.set(name,parts.get(name).filter(f=>f.cls!=='top').concat(p.out))
  }
}

/* The holdings' walls, towers and gates: each piece of a ring that is a module's picture (gfx/defenceart.js DefenceArt: its model kept
   on it, R) laid as that model's faces, coloured as its picture paints them where it shows them (its snow, its doors, its banners'
   cloth) and as the model's own texels where it hides them (its back, its north faces); one mesh a module, stood wherever the ring
   puts it (an instance each), as high as its piece's lift. Portal3D makes the openings and frames. Flags and the moat's lap stay
   pictures. A ring made again when its picture is (TownWall art) */
class Walls3D{
  constructor(V,U){this.V=V;this.U=U;this.rings=new Map();this.laid=new Set();this.part=new Set();this.mods=new Map()}
  sync(x0,y0,x1,y1){
    const seen=new Set(),steps=ModelAhead.live;this.laid.clear();this.part.clear();let made=0;
    for(const t of TOWNS){
      if(t.x<x0-500||t.x>x1+500||t.y<y0-500||t.y>y1+500)continue;
      const r=typeof TownWall!=='undefined'&&TownWall.of(t);if(!r)continue;
      let A;try{A=TownWall.shown(t,r)}catch(e){continue}
      if(A===WALL_NONE)continue;
      seen.add(t);
      let o=this.rings.get(t);
      if(o&&o.A!==A){this.drop(t);o=null}
      if(!o){if(made>=1){for(const q of A)if(q.mod?.R)this.part.add(q);continue}made++;o=this.make(A);this.rings.set(t,o)}
      this.place(o,Walls3D.seen,steps);Walls3D.foot(t,r,A)
    }
    for(const t of this.rings.keys())if(!seen.has(t))this.drop(t)
    // (what no one has seen yet, in this frame's time left)
    if(steps)for(const o of this.rings.values())for(const b of o.batches)if(b.mesh===undefined&&!this.ready(b,false))return
  }
  // (a moat's bridge is MoatDecks3D's model: its picture not stood up as a card; nor its water's lap on the stone, flat on the
  //  land, and a side gate's banner beside it: its gatehouse's model wears it (portals3d.js); nor a cut corner's strips, found in part (part): it
  //  stands whole once all of it is found; nor a piece whose model is still to come (part too))
  has(q){return Portal3D.overlay(q)||q.part==='bridge'||q.part==='lap'||q.part==='flag'||this.laid.has(q)||this.part.has(q)}
  drop(t){
    const o=this.rings.get(t);if(!o)return;
    for(const {mesh:g,list} of o.batches)if(g){
      this.V.scene.remove(g);g.dispose();
      if(list[0].mod.own||list[0].mod.R.transient){g.geometry.dispose();g.material.map.dispose();g.material.dispose()}
    }
    this.rings.delete(t)
  }
  // (the modules of no ring standing, for LETGO.idle ms, given up: core/letgo.js)
  tidy(now){
    const used=new Set();for(const o of this.rings.values())for(const b of o.batches)used.add(b.list[0].mod.R);
    for(const [R,M] of this.mods){
      if(used.has(R)){M.gone=0;continue}
      if(!M.gone){M.gone=now;continue}
      if(now-M.gone<LETGO.idle)continue;
      M.geo.dispose();M.mat.map.dispose();M.mat.dispose();this.mods.delete(R)
    }
  }
  // A cut corner's first strip stands for its whole band. Broken corners have their own geometry.
  make(A){
    const by=new Map(),bands=new Map(),lead=new Map();
    for(const q of A){
      if(!q.mod?.R||q.room||q.crest||Portal3D.overlay(q))continue;
      const b=q.mod.band;
      if(b){
        if(lead.has(b)){bands.get(lead.get(b)).push(q);continue}
        lead.set(b,q);bands.set(q,[q])
      }
      const k=q.mod.own?b:q.mod.R;
      if(!by.has(k))by.set(k,{list:[]});
      by.get(k).list.push(q)
    }
    return {A,batches:[...by.values()],bands}
  }
  // (a batch's module made: whole, or by its steps while the map runs (ModelAhead); due: it stands in view)
  ready(b,due){
    const d=b.list[0].mod;if(!d.own&&!d.R.transient&&this.mods.has(d.R))return true;
    if(b.made!==undefined)return true;
    b.gen??=this.modSteps(d.R,!!d.band,d.own);
    const r=ModelAhead.run(due,ms=>ModelAhead.steps(b.gen,ms));if(!r)return false;
    b.gen=null;b.made=r.value;return true
  }
  batch(list,made){
    const d=list[0].mod,M=made!==undefined?made:this.mod(d.R,!!d.band,d.own);if(!M)return null;
    const g=Detail3D.keep(stopsLight(new THREE.InstancedMesh(M.geo,M.mat,list.length)));
    g.castShadow=g.receiveShadow=true;g.count=0;
    this.V.scene.add(g);return g
  }
  static seen(q){return seenTile(q.tx,q.ty)}
  // Pack discovered pieces at the front. A late terrain lift can move them without changing exploration.
  // (steps: a module made by its steps (ready), its pieces waiting for it)
  place({bands,batches},seen=Walls3D.seen,steps=false){
    for(const batch of batches){
      if(batch.mesh===null)continue;
      let g=batch.mesh,n=0,changed=false;
      for(const q of batch.list){
        const band=bands.get(q);
        if(band&&!band.every(seen)){for(const p of band)this.part.add(p);continue}
        if(!band&&!seen(q))continue;
        if(!g){if(steps&&!this.ready(batch,true)){for(const p of batch.list)this.part.add(p);break}g=batch.mesh=this.batch(batch.list,batch.made);if(!g)break}
        if(band)for(const p of band)this.laid.add(p);
        else this.laid.add(q);
        const a=g.instanceMatrix.array,i=16*n+12,x=Math.fround(q.x-q.mod.dx/2),y=Math.fround(Walls3D.up(bands,q)),z=Math.fround(q.y-q.mod.dy/2);
        if(a[i]!==x||a[i+1]!==y||a[i+2]!==z){
          a[i]=x;a[i+1]=y;a[i+2]=z;changed=true
        }
        n++
      }
      if(!g||!changed&&n===g.count)continue;
      g.visible=n>0;g.count=n;
      if(changed)g.instanceMatrix.needsUpdate=true;
      if(n)cullBy(g)
    }
  }
  // (a piece's lift: a cut corner's its strips' mean)
  static up(B,q){const L=B.get(q);return L?Math.round(L.reduce((s,p)=>s+p.up,0)/L.length):q.up}
  // (a module's mesh: its faces, at a game px two of its picture's each way; its texels as painted where its picture shows that face)
  //  (a cut corner's (aslant) its own parts only, the d's: not the walls it joins for its outline's sake; one with a part fallen
  //   (own: what of it stands, defenceart.js DefenceArt strips') its own mesh, not kept, its texels elsewhere none)
  //  (a face turned from the picture's front (a round tower's, a cut corner's, a cone's) is painted there half in light and half in shade:
  //   its stone in one tone here, as the wall's is, what else is on it (a door, snow) as painted: the owner, 2026-12-24, "Why this
  //   tower is not the same material or color with wall")
  static turned(f){return(f.cls==='wall'||f.cls==='roof')&&!!f.eu&&Math.abs(f.eu[1])>=.05}
  // (every material's tones: which of them a colour is painted in, if any)
  static tones(){
    if(this.toned)return this.toned;const M=this.toned=new Map();
    for(const k of PX.MODEL_MAT)for(const [r,g,b] of PX.modelTones(k)){const c=r<<16|g<<8|b;(M.get(c)||M.set(c,new Set()).get(c)).add(k)}
    return M
  }
  // (is a turned face's colour c what else is on it, not its own stone, lit or shaded)
  static other(f,c){const M=this.tones().get(c),own=PX.DEFENCE.inlay[f.mat];return!!M&&!M.has(f.mat)&&!(own&&own.some(k=>M.has(k)))}
  // (a module's faces as they stand: {faces, cap, parts}; null: none)
  static solid(R,aslant){
    const faces=R.I.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3&&(!aslant||/^d/.test(f.part||'')));if(!faces.length)return null;
    const body=Fort3D.batter(faces);
    return {faces,cap:Fort3D.cap(faces),parts:R.damage?R.damage.faces(body):Portal3D.faces(R,body)}
  }
  /* A ring's own footing (march.js Footings; the owner, 2026-12-27: "Make sure all units not clipping with walls etc."): each piece cut
     across at a man's height (footCut). Its tiles are shut already (townwalls.js): kept are the rects that reach past them, a tower's
     round foot, a batter, a gate's piers in its passage. A stair has its own (wallstairs.js); a broken piece whose ground is open
     is a breach, climbed over. Read while the ring stands in the view, one new module a frame (sync), so none waits for it; kept with
     the ring's art; none till then. */
  static NONE=[];
  footing(t){return this.rings.get(t)?.A._foot||Walls3D.NONE}
  lanes(t){return this.rings.get(t)?.A._lanes||Walls3D.NONE}
  static stands(q){return !!q.mod?.R&&!q.room&&!q.crest&&q.part!=='stair'&&!Portal3D.overlay(q)}
  static foot(t,r,A,most=1){
    if(A._foot)return A._foot;
    for(let i=A._cut||0;i<A.length;i++){
      const q=A[i];A._cut=i;
      if(Walls3D.stands(q)&&!Walls3D.cuts.has(q.mod.R)){if(!most--)return null;Walls3D.cut(q.mod.R,!!q.mod.band)}
    }
    const gates=new Set(r.gates),shut=new Set(r.shut.filter(i=>!gates.has(i))),bands=new Set();let out=[];
    for(const q of A){
      if(!Walls3D.stands(q))continue;
      const b=q.mod.band;if(b){if(bands.has(b))continue;bands.add(b)}
      const at=q.ty*MW+q.tx;if(q.mod.R.damage&&!shut.has(at)&&!gates.has(at))continue;
      for(const c of Walls3D.cut(q.mod.R,!!b)){
        const x=q.x-q.mod.dx/2+c.x,y=q.y-q.mod.dy/2+c.y;let past=false;
        for(let j=Math.floor(y/TILE);!past&&j*TILE<y+c.h;j++)for(let i=Math.floor(x/TILE);i*TILE<x+c.w;i++)if(!shut.has(j*MW+i)){past=true;break}
        if(past)out.push({ring:t,x,y,w:c.w,h:c.h})
      }
    }
    A._lanes=gateLanes(r.plan,out);
    for(const l of A._lanes)out=out.flatMap(b=>boxLess(b,l));
    // (the walkers' squares laid again at once: a fight on the map stands still in the time they are looked at by)
    FootGrid.map.clear();
    return A._foot=out
  }
  static cuts=new WeakMap();
  // (a module's triangles, world px from its own corner, of its faces as they stand (M: solid's); none: null)
  static tris(R,aslant,M=Walls3D.solid(R,aslant)){
    return M?M.parts.flatMap(f=>{const P=f.P.map(([x,y,z])=>[x/2,y/2,z/2]);return P.slice(2).map((p,i)=>[P[0],P[i+1],p])}):null
  }
  static cut(R,aslant){
    let C=Walls3D.cuts.get(R);if(C)return C;
    const T=Walls3D.tris(R,aslant);
    C=T?footCut(T):[];
    Walls3D.cuts.set(R,C);return C
  }
  /* What stands on a ring's walk, at a man's shins up there (the owner, 2026-12-27: "Make sure all units not clipping with walls
     etc."; left then: men at the merlons touched them. 2026-12-28). A battlement's post is RING_FIGHT.edge px in from its wall's
     face, where the 2D map draws a man at the merlons; in the 3D view that is in the parapet's stone. So each piece is cut across
     DECK.up px over its own walk (walkZ, deckCut) and the thin of it kept (thin px or less one way: a parapet, a kerb, a rail; a
     tower's body is none of his), in squares cell px wide (deck: {at}). Read as its footing is, most new modules a call; none till all are. A
     man up there is drawn r px clear of them (clear), at most reach px in from his place, tried each step px (wide px about, by
     a tower's side); his place in the fight stays his own (gfx/world3d.js walked). */
  static DECK={up:.75,thin:3.2,cell:8,most:3,reach:4,step:.25,wide:5.5,tower:8};
  static decks=new WeakMap();
  // (how high a module's walk is, world px: of its wide level faces over the ground's (half its widest's or more) the nearest z0,
  //  its ring's walk as its row has it. A wall's is that and what its ground and its rise add; a tower's the floor its wall's walk
  //  comes in on, not its plinth nor its top. null: none)
  static walkZ(M,z0){
    const by=new Map();let m=0,z=null;
    for(const f of M.parts){
      const P=f.P,h=P[0][2];if(h<4||P.some(p=>Math.abs(p[2]-h)>.01))continue;
      let a=by.get(h)||0;for(let i=1;i+1<P.length;i++)a+=Math.abs((P[i][0]-P[0][0])*(P[i+1][1]-P[0][1])-(P[i+1][0]-P[0][0])*(P[i][1]-P[0][1]));
      by.set(h,a);if(a>m)m=a
    }
    for(const [h,a] of by)if(a*2>=m&&(z==null||Math.abs(h/2-z0)<Math.abs(z-z0)))z=h/2;
    return z
  }
  static deckCut(R,aslant,z0){
    let C=Walls3D.decks.get(R);if(C)return C;
    const M=Walls3D.solid(R,aslant),z=M&&Walls3D.walkZ(M,z0),X=Walls3D.DECK;
    C=z==null?[]:footCut(Walls3D.tris(R,aslant,M),2,[z+X.up]).filter(c=>Math.min(c.w,c.h)<=X.thin);
    Walls3D.decks.set(R,C);return C
  }
  /* A tower's top, from its model as its walk is (the owner, 2026-12-28: "check clipping units above tower roof"). The fight
     stands a man on one a quarter of a half tile in from his half tile's edge: the outer men of a round one in its parapet, of
     a great one in its turrets. topOf: a model that rises tower px or more over its own walk, {w: that walk, x, y: its upper
     part's middle} (null: a stretch of wall). topCut: what stands on its floor h up it, cut DECK.up px over that, each face a
     line of points two steps apart in cells as a deck's (a ring's hollow stays open, which a footing's cut fills) */
  static tops=new WeakMap();
  static topOf(R,aslant,z0){
    let C=Walls3D.tops.get(R);if(C!==undefined)return C;
    const M=Walls3D.solid(R,aslant),w=M&&Walls3D.walkZ(M,z0),X=Walls3D.DECK;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    if(w!=null)for(const f of M.parts)for(const [x,y,z] of f.P)if(z/2>=w+X.tower){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
    C=x1>x0?{w,x:(x0+x1)/4,y:(y0+y1)/4,x0:x0/2,y0:y0/2,x1:x1/2,y1:y1/2,cuts:new Map()}:null;
    Walls3D.tops.set(R,C);return C
  }
  static topCut(R,aslant,C,h){
    const X=Walls3D.DECK,key=Math.round(h*4);let at=C.cuts.get(key);if(at)return at;
    C.cuts.set(key,at=new Map());
    for(const T of Walls3D.tris(R,aslant)){
      const e=[],z=h+X.up;
      for(let i=0;i<3;i++){
        const a=T[i],b=T[(i+1)%3];
        if(a[2]>=z!==b[2]>=z){const k=(z-a[2])/(b[2]-a[2]);e.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}
      }
      if(e.length<2)continue;
      const [[ax,ay],[bx,by]]=e,n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/X.step/2));
      for(let i=0;i<=n;i++){
        const o={x:ax+(bx-ax)*i/n,y:ay+(by-ay)*i/n,w:0,h:0},k=Math.floor(o.y/X.cell)*65536+Math.floor(o.x/X.cell),L=at.get(k);
        if(L)L.push(o);else at.set(k,[o])
      }
    }
    return at
  }
  static walks(q){return !!q.mod?.R&&!q.room&&q.part!=='stair'&&!Portal3D.overlay(q)}
  static deck(t,r,A,most=Walls3D.DECK.most){
    if(A._deck)return A._deck;
    const z=r.plan.def.wallRow({k:'wall'}).z/2,cs=Walls3D.DECK.cell,at=new Map(),bands=new Set(),tops=[];
    for(let i=A._decked||0;i<A.length;i++){
      const q=A[i];A._decked=i;
      if(Walls3D.walks(q)&&!Walls3D.decks.has(q.mod.R)){if(!most--)return null;Walls3D.deckCut(q.mod.R,!!q.mod.band,z)}
    }
    for(const q of A){
      if(!Walls3D.walks(q))continue;
      const b=q.mod.band;if(b){if(bands.has(b))continue;bands.add(b)}
      for(const c of Walls3D.deckCut(q.mod.R,!!b,z)){
        const o={x:q.x-q.mod.dx/2+c.x,y:q.y-q.mod.dy/2+c.y,w:c.w,h:c.h};
        for(let j=Math.floor(o.y/cs);j*cs<o.y+o.h;j++)for(let i=Math.floor(o.x/cs);i*cs<o.x+o.w;i++){const k=j*65536+i,L=at.get(k);if(L)L.push(o);else at.set(k,[o])}
      }
      // (a tower's top, where it stands)
      const C=Walls3D.topOf(q.mod.R,!!b,z);
      if(C)tops.push({R:q.mod.R,aslant:!!b,C,ox:q.x-q.mod.dx/2,oy:q.y-q.mod.dy/2})
    }
    return A._deck={at,tops}
  }
  // (the tower of deck D whose upper part (x, y) is within: {R, aslant, C: its topOf, ox, oy: its model's place}; null: none)
  static topAt(D,x,y){return D.tops.find(T=>x>T.ox+T.C.x0&&x<T.ox+T.C.x1&&y>T.oy+T.C.y0&&y<T.oy+T.C.y1)||null}
  // (a ring's deck, read; null: not yet, or no ring of t's laid)
  deckOf(t){const g=this.rings.get(t),w=g&&TownWall.of(t);return w?Walls3D.deck(t,w,g.A):null}
  // (how near (x, y) is to what stands on deck D, r px looked round it: 0 in it, r clear of it)
  static near(D,x,y,r){
    const cs=Walls3D.DECK.cell,i1=Math.floor((x+r)/cs),j1=Math.floor((y+r)/cs);let m=r;
    for(let j=Math.floor((y-r)/cs);j<=j1;j++)for(let i=Math.floor((x-r)/cs);i<=i1;i++)for(const b of D.at.get(j*65536+i)||Walls3D.NONE){
      const d=Math.hypot(x-clamp(x,b.x,b.x+b.w),y-clamp(y,b.y,b.y+b.h));if(d<m)m=d
    }
    return m
  }
  // (where a man at (x, y) is drawn clear of it by r: along (ux, uy), his wall's way in, to the first place clear, on the walk
  //  still (ok). One in the stone (nearer than r/2: a battlement's post) goes in only, through all of its parapet (a palisade's
  //  is stake by stake); one that only brushes something goes either way, never nearer it (the court's rail). No place clear in
  //  reach (a narrow walk): the clearest, if better than his own. null: his own place. inOnly: in only whatever touches him (a
  //  tower's top, cut as lines: one between a thick parapet's two faces is as far from both as one who brushes it))
  static clear(D,x,y,r,ux,uy,ok,inOnly){
    const X=Walls3D.DECK,d0=Walls3D.near(D,x,y,r),deep=inOnly||d0<r/2;if(d0>=r-1e-6)return null;
    let best=null,bd=d0+X.step;
    for(const way of deep?[1]:[1,-1])for(let s=X.step;s<=X.reach;s+=X.step){
      const px=x+ux*s*way,py=y+uy*s*way,d=Walls3D.near(D,px,py,r);
      if(ok&&!ok(px,py)||!deep&&d<d0)break;
      if(d>=r-1e-6)return{x:px,y:py};
      if(d>bd){bd=d;best={x:px,y:py}}
    }
    // (in the stone and none straight in (a tower's side stands over his post): the nearest clear about, wide px at most, not
    //  out of his wall's way in)
    if(deep){
      let e0=X.wide+1e-6,q=null;
      for(let a=0;a<=X.wide;a+=X.step*2)for(let b=-X.wide;b<=X.wide;b+=X.step*2){
        const e=Math.hypot(a,b),px=x+ux*a-uy*b,py=y+uy*a+ux*b;
        if(e<e0&&Walls3D.near(D,px,py,r)>=r-1e-6&&(!ok||ok(px,py))){e0=e;q={x:px,y:py}}
      }
      if(q)return q
    }
    return best
  }
  mod(...a){return PX.runSteps(this.modSteps(...a))}
  *modSteps(R,aslant,own){const shared=!own&&!R.transient;let M=shared&&this.mods.get(R);if(M)return M;const I=R.I,N=R.N,F=I.F,D=R.D,ix=new Map(F.map((f,k)=>[f,k])),solid=Walls3D.solid(R,aslant);if(!solid)return null;
    const col=(f,u,v)=>{if(f.portal)return Portal3D.color(f,u,v);const a=(u-(f.uo||0))/f.su,Q=[0,1,2].map(i=>f.O[i]+f.eu[i]*a+f.ev[i]*v),x=Math.floor(R.ox+Q[0]),y=Math.floor(R.oy+Q[1]-Q[2]);
      if(R.damage&&R.damage.cut(f,Q))return[0,0,0,0];
      if(own&&!own(Math.floor(Q[0]),Math.round(Q[1]),Q[2]))return[0,0,0,0];
      if(x>=0&&y>=0&&x<N&&y<N){const i=y*N+x;if(I.fi[i]===ix.get(f.source||f)&&D[i*4+3]&&(!Walls3D.turned(f.source||f)||Walls3D.other(f,D[i*4]<<16|D[i*4+1]<<8|D[i*4+2])))return[D[i*4],D[i*4+1],D[i*4+2],255]}return PX.faceTexel({seed:7},f,u,v)};
    const {cap,parts}=solid;
    // (its spire's needle, on its tip as the cap has it: gfx/yard3d.js)
    const tip=cap&&parts.filter(f=>f.sm?.k==='needle').map(f=>({...f,rf:null,P:f.P.map(cap)}));
    const {geo,sheet}=yield* facesMeshSteps(tip?.length?parts.filter(f=>f.sm?.k!=='needle').concat(Yard3D.faces({},tip,z=>z)):parts,col,(P,f)=>{
      const [x,y,z]=cap&&f.rf?cap(P):P;
      return [x/2,(z+(f.prio||0)*.002)/2,y/2]
    },Build3D.relief);
    // (its joints and its light a building's, worn by the weather: gfx/build3d.js lit)
    M={geo,mat:Build3D.lit(this.V.veiled(new THREE.MeshLambertMaterial({map:this.V.tex(sheet,true),side:THREE.DoubleSide,alphaTest:(own||R.damage?.spans.length) ? .5 : 0}),this.U),0,1)};if(shared)this.mods.set(R,M);return M}
}

/* The holdings' buildings: each built lot its model's faces at the finer detail (lotModel), each face's own colours on a sheet of
   the lot's (PX.faceTexel), placed as the map places its picture (lotDrawBox, modelOffset), its heights as that picture draws them,
   a px a unit; its plan at its own true depth, from the picture's bottom edge (its lot's front) back: the picture lays the ground
   at half its depth (PX.MODEL_CAMERA.depth), so a building covers the front half of its lot there, and all of it as it stands
   (a round hall round at every turn; its side doors at its lot's middle, where the lanes go to them: world/lots.js); its windows
   lit at night. A few laid a frame */
// (a building's model as a mesh, its picture n px across with its top left at (x, y) as the 2D map draws it: lit, its windows a glow
//  by night (glowAt) and lamps (userData.wins: windowsOf); under the veil U)
// (a holding's building's height z px beside a man's: WORLD3D.tall; one line for all of it, so its parts still meet)
const tallOf=z=>{const K=WORLD3D.tall;return z<=0?z:Math.min(z,K.floor)*K.low+Math.max(0,z-K.floor)*K.high};
// (a side wall or roof (face f) with a texel each px of its true length: its picture's, drawn at half depth, showed its stones and
//  windows twice as wide, two windows in one long band; its decals keep their size about their middles)
function sideFace(f){const D=PX.MODEL_CAMERA.depth;if(D===1||!f.eu||Math.abs(f.eu[1])<.9||f.round||f.vo!=null||f.cls!=='wall'&&f.cls!=='roof'&&f.cls!=='lip')return f;
  return{...f,su:f.su/D,uo:(f.uo||0)/D,fw:f.fw/D,dec:f.dec&&f.dec.map(d=>({...d,u0:Math.round((d.u0+d.w/2)/D-d.w/2)}))}}
// (a spire's face, f.tz [z, k]: k times as high over z here; the picture's cell has no room for it: engine/model.js loft)
const loftZ=(tz,z)=>tz&&z>tz[0]?tz[0]+(z-tz[0])*tz[1]:z;
function lofty(f){const t=f.tz;if(!t)return f;const e=f.ev&&[f.ev[0],f.ev[1],f.ev[2]*t[1]],l=e&&Math.hypot(...e)||1,at=([x,y,z])=>[x,y,loftZ(t,z)];
  return{...f,P:f.P.map(at),O:f.O&&at(f.O),ev:e&&e.map(v=>v/l)}}
// (how much higher a holding's building stands in 3D than its model m: as high as its plan has it. The fit squeezes a tall one down till
//  its picture fits the 2D map's square (m.scale.z, engine/model.js: a League townhouse to .6 of its height, its doors cut by its
//  eaves); nothing here has a square to fit. The owner, 2026-12-27: "Make sure structure building is in correct proportion")
const trueHeight=m=>m.scale&&m.scale.z>0&&m.scale.z<1?1/m.scale.z:1;
// (face f stretched to k times its height: its walls longer, its windows as far up them, each its own size, the shade under its
//  eaves (ae, aed) as deep)
function taller(f,k){const e=f.ev&&[f.ev[0],f.ev[1],f.ev[2]*k],l=e&&Math.hypot(...e)||1,n=f.tn&&[f.tn[0],f.tn[1],f.tn[2]/k],d=n&&Math.hypot(...n)||1,at=([x,y,z])=>[x,y,z>0?z*k:z];
  return{...f,P:f.P.map(at),O:f.O&&at(f.O),ev:e&&e.map(v=>v/l),tn:n?n.map(v=>v/d):f.tn,fh:f.fh&&f.fh*l,hz:f.hz&&f.hz*k,ae:f.ae&&f.ae+f.hz*(k-1),aed:f.aed&&f.aed+f.hz*(k-1),dec:f.dec&&f.dec.map(q=>({...q,v0:Math.round(q.v0*l)}))}}
// (modelMeshSteps: a step at a time, facesMeshSteps'; V.dress: with the dressing beside it (px.D: a hedge, a garden, a yard's tree),
//  which the 2D map draws and the 3D view does not: gfx/stillbake.js)
function modelMesh(...a){return PX.runSteps(modelMeshSteps(...a))}
function* modelMeshSteps(V,m,x,y,n,U,detail=Fort3D,up=z=>z){const F=m&&m.px&&m.px.F,off=F&&modelOffset(m);if(!off)return null;const [ex,ey]=off,q=n/m.cell,D=PX.MODEL_CAMERA.depth,hi=up===tallOf?trueHeight(m):1,faces=(V.dress?F.concat(m.px.D||[]):F).filter(f=>!f.ghost&&f.P&&f.P.length>=3).map(f=>{const g=lofty(sideFace(f));return hi>1?taller(g,hi):g});
  const paint=detail.texel?detail.texel.bind(detail):PX.faceTexel;
  // (its round and slanted parts last, round and straight: gfx/rounds3d.js, at their true height already)
  // (its spires as high as they are to stand: lofty)
  // (its living trees apart: gfx/crowns3d.js; painted as the plan has them under V.dress)
  const [own,trees,bushes]=V.dress?[detail.faces(m,faces),[],[]]:Crowns3D.part(detail.faces(m,faces));
  // (its cloth hung last: gfx/cloth3d.js; then its tents' doors cut open: gfx/flaps3d.js)
  // (its awnings and roofs on posts over people's heads first: gfx/headroom3d.js)
  const tall=z=>up(z*q)/q,laid=Flap3D.faces(m,Cloth3D.faces(m,Build3D.faces(m,Yard3D.faces(m,Headroom3D.faces(own,q,tall),tall),tall)),tall),at=([X,gs,zz],f)=>[X*q,f.tall?zz*q:up((zz+(f.prio||0)*.002)*q),gs*q/D],mesh=yield* buildingMeshSteps(V,laid,(f,u,v)=>paint(m,f,u,v),at,U,m.snow?1:0);
  mesh.userData.hearths=Build3D.hearthsOf(laid,at);// (its fires' beds: gfx/hearths.js burn)
  mesh.position.set(x+ex*q,0,y+(m.cell-(m.cell-ey)/D)*q);
  if(trees.length||bushes.length)Crowns3D.stand(mesh,Crowns3D.mesh(V,U,trees,bushes,at,!!m.snow));
  // (its mills' sails and wheel, each a mesh of its own on it, turning: gfx/rotors3d.js; a picture taken of it has the 2D map's over it)
  if(!V.dress)for(const R of Rotor3D.parts(m,F,z=>tall(z*hi)))Rotor3D.stand(mesh,yield* buildingMeshSteps(V,R.faces,(f,u,v)=>paint(m,f,u,v),at,U,0),R,at,m.seed);
  return mesh}
// (snow: how much lies on it whatever the weather, a house in the frost's)
function buildingMesh(...a){return PX.runSteps(buildingMeshSteps(...a))}
function* buildingMeshSteps(V,faces,paint,at,U,snow=0){
  const T=THREE,{geo,sheet,wm,wins}=yield* facesMeshSteps(faces,paint,at,Build3D.relief);
  const mat=Build3D.lit(V.veiled(new T.MeshLambertMaterial({map:V.tex(sheet,true),side:T.DoubleSide,emissiveMap:wm?V.tex(wm,true):null,emissive:wm?0xffe2b0:0,emissiveIntensity:0}),U),snow),mesh=Detail3D.keep(new T.Mesh(geo,mat));
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData.wins=wins;return stopsLight(mesh)}
const glowAt=(mesh,a)=>{if(mesh&&mesh.material.emissiveMap)mesh.material.emissiveIntensity=a*WORLD3D.light.glow};
function dropMesh(mesh){for(const o of mesh.userData.rotors||[]){Rotor3D.live.delete(o);dropMesh(o)}const c=mesh.userData.crown;if(c){c.geometry.dispose();c.dispose()}mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.emissiveMap?.dispose();mesh.material.dispose()}
/* (where picture px (px, py) of model m's picture is in the model: [x, ground, up] on the face it shows there (the nearest that
   shows one within r px, under it first: a flag by its pole's top), else on the ground. For what a picture marks on itself (its
   fire, its flag: gfx/structures.js siteCanvas) stood at its own place by its model) */
function modelPoint(m,px,py,r=3){const off=modelOffset(m),I=m.px,N=m.cell;if(!off)return null;const [ex,ey]=off,a=px-ex,b=py-ey;
  for(let d=0;d<=r;d++)for(let j=d;j>=-d;j--)for(let i=-d;i<=d;i++){if(Math.max(Math.abs(i),Math.abs(j))!==d)continue;const X=Math.floor(px)+i,Y=Math.floor(py)+j;if(X<0||Y<0||X>=N||Y>=N)continue;
    const f=I.F[I.fi[Y*N+X]];if(!f||!f.P||f.P.length<3)continue;const [p,q,s]=f.P,u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[s[0]-p[0],s[1]-p[1],s[2]-p[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dn=n[1]+n[2];
    if(Math.abs(dn)<1e-6)continue;const up=(n[1]*(p[1]-b)+n[2]*p[2]-n[0]*(a-p[0]))/dn;return[a,up+b,loftZ(f.tz,Math.max(0,up))]}
  return[a,b,0]}
// (the same for a picture s model px a px, from its picture's corner: [east, up, south] px of the picture)
function modelSpot(m,px,py,s){const Q=modelPoint(m,px*s,py*s,3*s),[ex,ey]=modelOffset(m),D=PX.MODEL_CAMERA.depth,N=m.cell;return[(ex+Q[0])/s,Q[2]/s,(N-(N-ey)/D+Q[1]/D)/s]}
/* What stands on the map with a model of its own, off the holdings' lots (the owner, 2026-12-15: "Make sites into 3d"): a site's
   picture (a camp, a hideout and its places, a lair's mouth, a cave, ruins, a tomb, a shrine: gfx/structures.js siteCanvas, its
   maker kept on it, mk) and a camp's tents and pieces (gfx/campart.js CampArt), each laid as its model's faces where the map draws
   its picture (World3D model, called as it is drawn: the picture's corner on the map, its size), as the buildings are (modelMesh).
   A picture's model is made once (protos) and stood wherever that picture is drawn; WORLD3D.stood.make of them made a frame, a
   picture a card until its own is. One not drawn a frame is hidden, and let go after stood.keep frames */
/* A building's or a place's foot on a step of the ground (the owner, 2026-12-27: "Make sure strucutres or buildings are not collapse"):
   its model stands at one height, so where it reaches past a step's edge it hung in the air (a pasture's barn, a stable's end, caves,
   7 px up). mesh, its ground at up, its size k: its walls' feet go down to the lowest ground under them, a foundation, what of it is
   in the higher ground unseen; its floors stay. How far, px (0: level ground, the mesh as it was). lift: the ground's height there */
function footDown(mesh,up,k=1,lift=up3){const K=WORLD3D.foot,g=mesh.geometry,p=g.attributes.position,I=g.index,at=I?i=>I.getX(i):i=>i,X=mesh.position.x,Z=mesh.position.z;let low=up;const F=[];
  for(let i=0;i<(I||p).count;i+=3){const v=[at(i),at(i+1),at(i+2)],y=v.map(j=>p.getY(j));if(Math.min(...y)>K.flat||Math.max(...y)<=K.flat)continue;
    for(let j=0;j<3;j++)if(y[j]<=K.flat){F.push(v[j]);low=Math.min(low,lift(X+p.getX(v[j])*k,Z+p.getZ(v[j])*k))}}
  const d=Math.min(K.most,up-low);if(d<K.gap)return 0;
  const G=mesh.geometry=g.clone();for(const i of F)G.attributes.position.setY(i,p.getY(i)-d/k);G.computeBoundingSphere();G.boundingBox=null;return d}
class Stood3D{
  constructor(V){this.V=V;this.protos=new Map();this.none=new WeakSet();this.list=[];this.tick=0;this.made=0}
  begin(){this.tick++;this.made=0}
  // (picture cv's model: {m, geo, mat, ox, oz, s, n}: its mesh's parts, its corner's place by its picture's, its px a picture px;
  //  null where it has no faces, undefined while it waits its turn)
  proto(cv){let p=this.protos.get(cv);if(p)return p;if(this.none.has(cv))return null;if(this.made>=WORLD3D.stood.make)return undefined;this.made++;let m=null,M=null;try{m=cv.mk(2);M=modelMesh(this.V,m,0,0,cv.width,undefined,Site3D)}catch(e){}
    if(!M){this.none.add(cv);return null}p={m,geo:M.geometry,mat:M.material,ox:M.position.x,oz:M.position.z,s:m.cell/cv.width,crown:M.userData.crown,n:0,spots:new Map(),wins:M.userData.wins};this.protos.set(cv,p);return p}
  at(cv,x,y,k){return this.list.find(o=>o.cv===cv&&o.k===k&&Math.abs(o.x-x)<1.5&&Math.abs(o.y-y)<1.5)}
  // (is picture cv's model standing with its corner at map px (x, y): drawn the frame before)
  has(cv,x,y,k){const o=this.at(cv,x,y,k);return !!o&&o.t>=this.tick-1}
  // (picture cv's model stood with its picture's corner at map px (x, y), k its size, up its ground's lift, a its share shown (a
  //  cleared site's half): true once it stands, its picture not to be drawn then, nor while it waits its
  //  turn: nothing stands there till then. False: it can have no model)
  put(cv,x,y,k,up,a=1,rise=1){const p=this.proto(cv);if(!p)return p===undefined;let o=this.at(cv,x,y,k);
    if(!o){const mesh=Detail3D.keep(stopsLight(new THREE.Mesh(p.geo,p.mat)));mesh.castShadow=mesh.receiveShadow=true;mesh.scale.setScalar(k);if(p.crown)mesh.add(Crowns3D.copy(p.crown));this.V.scene.add(mesh);p.n++;mesh.position.set(x+p.ox*k,up,y+p.oz*k);footDown(mesh,up,k);o={cv,x,y,k,mesh,p};this.list.push(o)}
    o.t=this.tick;o.mesh.visible=true;o.mesh.scale.y=k*rise;o.mesh.position.set(o.x+p.ox*k,up,o.y+p.oz*k);
    o.mesh.material=a<1?p.dim||(p.dim=this.V.veiled(Object.assign(p.mat.clone(),{transparent:true}))):p.mat;if(a<1)p.dim.opacity=a;return true}
  // (where picture px (px, py) of cv stands by its model, from its picture's corner: [east, up, south] px of the picture; null
  //  until its model is made)
  spot(cv,px,py){const p=this.protos.get(cv);if(!p)return null;const key=px+','+py;let q=p.spots.get(key);
    if(!q){q=modelSpot(p.m,px,py,p.s);p.spots.set(key,q)}return q}
  end(){const K=WORLD3D.stood.keep;this.list=this.list.filter(o=>{if(o.t===this.tick)return true;o.mesh.visible=false;if(this.tick-o.t<K)return true;this.V.scene.remove(o.mesh);if(o.mesh.geometry!==o.p.geo)o.mesh.geometry.dispose();if(--o.p.n<=0)this.free(o.cv);return false})}
  free(cv){const p=this.protos.get(cv);if(!p)return;p.geo.dispose();p.crown?.geometry.dispose();p.mat.map?.dispose();p.mat.emissiveMap?.dispose();p.mat.dispose();p.dim?.dispose();this.protos.delete(cv)}
  night(a){for(const p of this.protos.values())if(p.mat.emissiveMap)p.mat.emissiveIntensity=a*WORLD3D.light.glow}
  // (the windows of those standing this frame, in your sight, as lamps: windowLamps)
  lamps(out,n,a){for(const o of this.list){const w=o.p.wins,h=o.cv.width*o.k/2;if(o.t!==this.tick||!w.length||!inSight(o.x+h,o.y+h))continue;n=windowLamps(out,n,w,o.mesh.position,o.k,a,o.x*31+o.y)}return n}
}
class Lots3D{
  constructor(V){this.V=V;this.lots=new Map();this.market=new Market3D(V);this.small=new Set();this.ports=[];this.boards=new Map();this.jobs=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set(),steps=ModelAhead.live,later=[];let made=0;
    this.market.begin();this.small.clear();this.ports.length=0;this.boards.clear();// (boards: each holding's notice board as stood this time: World3D.boardAt)
    for(const t of TOWNS){if(!t.lots||t.x<x0-400||t.x>x1+400||t.y<y0-400||t.y>y1+400)continue;
      for(const l of t.lots){const X=l.x*TILE,Y=l.y*TILE,N=l.n*TILE;if(X>x1||X+N<x0||Y>y1||Y+N<y0)continue;seen.add(l);
        const was=this.lots.get(l);if(was)was.gone=0;
        const live=inSight(X+N/2,Y+N/2),on=live||seenTile(l.x,l.y)||seenTile(l.x+l.n-1,l.y+l.n-1);
        let o=this.lots.get(l);
        const remembered=l._memSt||l.st;
        if(on&&l.k==='port'&&(live?l.st:remembered)==='built')this.ports.push(t);
        const stage=live?Worksite3D.stage(t,l):o?.stage??(remembered==='building'?1:remembered==='ruined'?-1:0);
        if(!on&&!o&&!steps)continue;
        const shop=stage?null:Lots3D.shop(t,l);
        const key=!live&&o?o.key:l.k+':'+l.type+':'+l.lv+':'+l.n+':'+(l.yaw|0)+':'+stage+
          (shop?':'+shop+':'+t.kind+':'+(live?facCol(t):t._memCol||facCol(t))+':'+(live&&t.owner?facDev(t.owner):''):'');
        if(o&&o.key!==key&&!steps){this.drop(l);o=null}
        if(l.k==='nook'&&!stage&&Market3D.types.has(l.type)){
          if(o&&o.key!==key)this.drop(l);
          if(on){this.market.lot(l,X+N/2,Y+N/2,N,up3);this.small.add(l)}
          continue
        }
        // (made by its steps while the map runs, the one that stood there (its last stage's) kept till then; one no one has seen yet after all that are)
        if(steps&&!o&&!on){later.push(()=>this.work(t,l,key,stage,shop,live,false));continue}
        if(steps&&(!o||o.key!==key))o=this.work(t,l,key,stage,shop,live,true)||o;
        if(!steps&&!o&&on&&made<WORLD3D.lots){made++;o=this.stand(l,this.make(t,l,key,stage,shop,live),key,stage)}
        if(o&&o.mesh){
          o.mesh.visible=on;
          if(on)o.mesh.position.y=up3(X+N/2,Y+N-1);
          if(on&&o.mesh.userData.market)this.market.yard(o.mesh);
          if(on&&l.k==='centre'&&(!stage||stage==='upgrade')){const b=this.market.hall(o.mesh,l.seed,.71,up3,t.T.tabs.includes('jobs'));if(b)this.boards.set(t,b)}
        }
      }
    }
    this.market.end();
    for(const f of later)if(!f())break;
    for(const l of this.jobs.keys())if(!seen.has(l))this.jobs.delete(l);
    for(const [l,o] of this.lots)if(!seen.has(l)){
      if(this.lots.size>Letgo.of('lots')&&performance.now()-(o.gone||=performance.now())>LETGO.idle)this.drop(l);
      else if(o.mesh)o.mesh.visible=false
    }
  }
  // (the shop lot l of holding t is drawn as, its own model in 3D (Barracks3D, Stable3D, DrillGround3D, Lists3D), else null)
  static shop(t,l){if(l.k!=='house')return null;const S=HoldSpots.assign(t);return l===S.recruit?'recruit':l===S.stable?'stable':l===S.drill?'drill':l===S.lists?'lists':l===S.tilt?'tilt':null}
  // (a lot this view draws with a model of its own, not its picture's (march.js lotFooting): a shop's ('recruit', 'stable'), a market's
  //  piece's ('nook': Market3D lot); else null. Its footing: its model cut at a man's height (march.js footCut), world px)
  static own(t,l){if(l.st!=='built'||Worksite3D.stage(t,l))return null;return l.k==='nook'&&Market3D.types.has(l.type)?'nook':Lots3D.shop(t,l)}
  static footing(t,l,own){const N=l.n*TILE;if(own==='nook')return Market3D.footing(l.type,l.x*TILE+N/2,l.y*TILE+N/2,l.seed,N/16,l.yaw||0);return Shop3D.footing(t,l,own)}
  // (is its building laid in 3D: its entry on the map's list then draws only what is not the building: World3D figures)
  has(l){const o=this.lots.get(l);return this.small.has(l)||!!(o&&o.mesh&&o.mesh.visible)}
  // (is its model still to come, or not known to you yet: nothing stands there till then, not its flat picture: the owner, 2027-01-01,
  //  "focus in 3d". One that can have none keeps its picture)
  waits(l){const o=this.lots.get(l);return !o||!!o.mesh}
  drop(l){const o=this.lots.get(l);if(o&&o.mesh){this.V.scene.remove(o.mesh);dropMesh(o.mesh)}this.lots.delete(l)}
  crew(ents,cam,t,l){
    const mesh=this.lots.get(l)?.mesh;
    if(!mesh?.visible||!mesh.userData.deck)return false;
    Worksite3D.crew(mesh,t,l,1,(x,y,lift,draw)=>{
      ents.push({x,y,lift,top:true,f:()=>draw(x-cam.x,y-cam.y)})
    });
    return true
  }
  // (its foundation, on a step of the ground: footDown)
  static found(mesh,up){const g=mesh.geometry;if(g&&footDown(mesh,up))g.dispose();return mesh}
  // (lot l's building as made (o), stood on its ground in the place of the one before)
  stand(l,o,key,stage){
    if(o&&!stage)Lots3D.found(o.mesh,up3(l.x*TILE+l.n*TILE/2,(l.y+l.n)*TILE-1));
    if(this.lots.has(l))this.drop(l);
    o=o||{key,stage,mesh:null};this.lots.set(l,o);return o
  }
  // (lot l's building worked on for this frame's share: stood once it is done, else null)
  work(t,l,key,stage,shop,live,due){
    let j=this.jobs.get(l);if(!j||j.key!==key)this.jobs.set(l,j={key,gen:this.makeSteps(t,l,key,stage,shop,live)});
    const r=ModelAhead.run(due,ms=>ModelAhead.steps(j.gen,ms));if(!r)return null;
    this.jobs.delete(l);const o=this.stand(l,r.value,key,stage);if(o.mesh)o.mesh.visible=due;return o
  }
  make(...a){return PX.runSteps(this.makeSteps(...a))}
  *makeSteps(t,l,key,stage=Worksite3D.stage(t,l),shop=null,live=true){
    if(shop&&!stage){
      const o=yield* new (Shop3D.model(shop,l))(t,l,live).buildSteps(this.V,l);
      this.V.scene.add(o.mesh);return {...o,key,stage,shop}
    }
    const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N);let m;try{m=yield* lotModelSteps(t,l,2)}catch(e){return null}
    const mesh=yield* Worksite3D.buildingSteps(this.V,m,bx,by,bn,undefined,stage,tallOf);if(!mesh)return null;this.V.scene.add(mesh);return{key,stage,mesh,m,bx,by,bn,spots:new Map()}}
  // (where px (px, py) of its building's picture, n px wide, stands by its model: [x, y, up], the map px under it and its height
  //  over that ground; null while its building is not laid. For its flag, on its roof's top: gfx/structures.js holdingEnts)
  spot(l,px,py,n){const o=this.lots.get(l);if(!o||!o.mesh||!o.mesh.visible)return null;const key=px+','+py+','+n;let q=o.spots.get(key);
    if(!q){const k=o.bn/n,Q=modelSpot(o.m,px,py,o.m.cell/n);q=[o.bx+Q[0]*k,o.by+Q[2]*k,tallOf(Q[1]*k*trueHeight(o.m))];o.spots.set(key,q)}return q}
  night(a){for(const o of this.lots.values())glowAt(o.mesh,a)}
  // (has its building windows that are lamps: its one light before its door is not lit then, world3d.js lamps)
  lit(l){const o=this.lots.get(l);return !!(o&&o.mesh&&o.mesh.visible&&o.mesh.userData.wins.length)}
  // (the windows of the buildings laid, built and in your sight, as lamps: windowLamps)
  lamps(out,n,a){for(const [l,o] of this.lots){const N=l.n*TILE;if(l.st!=='built'||!this.lit(l)||!inSight(l.x*TILE+N/2,l.y*TILE+N/2))continue;n=windowLamps(out,n,o.mesh.userData.wins,o.mesh.position,1,a,l.id)}return n}
}
