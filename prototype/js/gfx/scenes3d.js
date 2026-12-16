'use strict';
/* The walked town (scene/scene.js) in 3D, on the map's canvas at the map's turn: its painted ground (sceneCv) laid on its heights
   (MapLayout liftAt), its walls and towers the map's models (Walls3D's modules, at a scene px a picture px), the rest stood on its feet
   as drawScene draws it (sceneEnt): its props on a sheet kept while they do not change, its folk on another. A unit a
   scene px; its buildings their models (modelMesh); no fog; its night its own veil (veil) */
// (a scene of its own on the view's canvas (the town, a field): its background, camera, the day's light and sun, and a veil of its
//  own (its sheets made by its owner; neutral until then))
function ownScene(o,V,bg){const T=THREE,L=WORLD3D.light,sc=o.scene=new T.Scene();o.V=V;sc.background=new T.Color(bg);o.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
  o.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);o.sun=new T.DirectionalLight(L.sun,L.sunI);o.sun.castShadow=World3D.pace.get('shadows');o.sun.shadow.bias=-.0004;o.sun.shadow.normalBias=.4;sc.add(o.hemi,o.sun,o.sun.target);
  o.light=new T.Color(1,1,1);o.shade=new T.Color(1,1,1).multiplyScalar(View3D.shade0());o.va=mkcv(1,1);o.vg=mkcv(1,1);o.U={veilA:{value:V.raw(o.va)},veilG:{value:V.raw(o.vg)},veilR:{value:new T.Vector4(0,0,1,1)},veilUp:{value:1},...lampU(o.light,o.shade)};return sc}
// (a veil's two sheets (Veil3D's way) over box (x, y, w, h) at r px a unit: draw() onto each, on black and on mid grey)
function veilOver(o,x,y,w,h,r,draw){const W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r)),was=ctx,U=o.U;
  for(const [cv,base,u] of [[o.va,'#000',U.veilA],[o.vg,'#808080',U.veilG]]){if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;u.value.dispose();u.value=o.V.raw(cv)}
    const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;try{draw()}catch(e){}finally{ctx=was}u.value.needsUpdate=true}
  U.veilR.value.set(x,y,w,h)}
// (a solid's corners gathered a quad at a time, each [x, up, z] and its px of a picture (at(x, up, z, j): [px, row]); geo(w, h): made, the picture w by h)
function quadSoup(){const P=[],U=[],I=[];return{
  quad(c,at){const i=P.length/3;c.forEach((p,j)=>{P.push(p[0],p[1],p[2]);const t=at(p[0],p[1],p[2],j);U.push(t[0],t[1])});I.push(i,i+1,i+2,i,i+2,i+3)},
  geo(w,h){const T=THREE,g=new T.BufferGeometry(),uv=new Float32Array(U.length);for(let k=0;k<U.length;k+=2){uv[k]=U[k]/w;uv[k+1]=1-U[k+1]/h}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();return g}}}
/* A walked town's steps as they stand (the owner, 2026-12-15: "Can you make a stair or road more realistic when traverse up to
   higher level such as from ground to wall, battlements. Or from lower road higher level with sharp edge"). A stair up the inside
   of its wall (scene/battlements.js WallWalk) is a solid, a block a step: its treads and the face toward you the px of its picture
   the 2D paints there (so facing north it is the 2D's picture), its risers and its ends their edge's px; the 2D's picture of it is
   not stood. And where a street climbs a bank (WORLD3D.steps.min px or more from a tile's middle to the next's: the 2D paints the
   street on up the slope and over the bank's face, scenedraw.js sceneLand) a flight of steps as wide as the street stands against
   the bank, its head at the bank's crest: stone, or boards on logs where the walls are timber, snow on them in the frost. Those
   on them stand on their treads (Town3D foot). The 2D view keeps its pictures */
class Steps3D{
  // (a wall stair's steps from its low end: each its px along it [a, b) and its height over its base; as its picture cuts them)
  static steps(c){const z=c.z,k=Math.max(2,Math.round(z/BATTLEMENTS.rise)),n=c.side?c.yB-c.yT:c.xb-c.xa,at=i=>i>=k?n:c.side?Math.round(i*n/k):Math.ceil(i*n/k);
    return Array.from({length:k},(_,i)=>({a:at(i),b:at(i+1),h:Math.round(z*(i+1)/k)}))}
  // (how high the stair's tread under scene px (x, y) stands, px; -Infinity off it)
  static tread(c,x,y){const r=c.side?(x>=c.xa&&x<=c.xb?c.yB-y:-1):y>=c.yF-1&&y<=c.yF+BATTLEMENTS.depth+1?(c.dir>0?x-c.xa:c.xb-x):-1,st=c.st3||(c.st3=Steps3D.steps(c));
    if(r<0||r>st[st.length-1].b)return -Infinity;return (c.lf||0)+(st.find(s=>r<s.b)||st[st.length-1]).h}
  // (a wall stair's solid, its base at the height its walk's lift gives it (c.lf), its foot a skirt under that)
  static wall(V,U,c){const X=BATTLEMENTS,img=c.ent.img,z=c.z,st=c.st3=Steps3D.steps(c),Q=quadSoup(),sk=-WORLD3D.steps.skirt;
    if(c.side){const e=c.side,n=c.yB-c.yT,ox=c.xa-c.ent.px,row=(zd,h)=>Math.min(zd-c.yT-h+z,n+z-.5),rule=(x,h,zd)=>[x-c.xa+ox,row(zd,h)],xo=e>0?c.xb:c.xa,eu=(e>0?c.xb-c.xa-.5:.5)+ox;
      st.forEach((s,i)=>{const za=c.yB-s.a,zb=c.yB-s.b,lo=i?st[i-1].h:sk;
        Q.quad([[c.xa,s.h,zb],[c.xa,s.h,za],[c.xb,s.h,za],[c.xb,s.h,zb]],rule);Q.quad([[c.xa,s.h,za],[c.xa,lo,za],[c.xb,lo,za],[c.xb,s.h,za]],rule);
        // (its open side and, under its head, its north end: a course a step under it, each the px of that step's riser)
        for(let j=-1;j<=i;j++){const h0=j<0?sk:j?st[j-1].h:0,h1=j<0?0:st[j].h,zr=c.yB-(j<0?0:st[j].a);
          Q.quad([[xo,h1,zb],[xo,h1,za],[xo,h0,za],[xo,h0,zb]],(x,h)=>[eu,row(zr,h)]);
          if(i===st.length-1)Q.quad([[c.xa,h1,zb],[c.xb,h1,zb],[c.xb,h0,zb],[c.xa,h0,zb]],(x,h)=>[x-c.xa+ox,row(zr,h)])}})}
    else{const w=c.xb-c.xa,D=X.depth,up=img.height-(z+D+2),z0=c.yF,z1=c.yF+D,row=(zd,h)=>Math.min(zd-c.yF-h+z+1+up,z+D+up+.5),rule=(x,h,zd)=>[x-c.xa,row(zd,h)],
        at=r=>c.dir>0?c.xa+r:c.xb-r,col=r=>c.dir>0?r+.5:w-r-.5,xe=at(w);
      st.forEach((s,i)=>{const xa=at(s.a),xb=at(s.b),lo=i?st[i-1].h:sk;
        Q.quad([[xa,s.h,z0],[xa,s.h,z1],[xb,s.h,z1],[xb,s.h,z0]],rule);Q.quad([[xa,s.h,z1],[xa,sk,z1],[xb,sk,z1],[xb,s.h,z1]],rule);
        Q.quad([[xa,s.h,z0],[xa,lo,z0],[xa,lo,z1],[xa,s.h,z1]],(x,h)=>[col(s.a),row(z1,h)])});
      Q.quad([[xe,z,z0],[xe,sk,z0],[xe,sk,z1],[xe,z,z1]],(x,h)=>[col(w-1),row(z1,h)])}
    const T=THREE,m=new T.Mesh(Q.geo(img.width,img.height),V.veiled(new T.MeshLambertMaterial({map:V.tex(img),alphaTest:.5,side:T.DoubleSide}),U));
    m.position.y=c.lf||0;m.castShadow=m.receiveShadow=true;m.userData={bld:true,stair:c};return m}
  /* (a town's streets' flights: where two street tiles side by side (not under its walls) stand min px or more apart in height, a
     flight between them, those abreast one flight: its head where the land has reached the higher tile's height (its crest), its
     run run px a px of its rise back from there toward the lower (to that tile's far edge at most), its treads level across it:
     each the higher of its even rise and the ground under its middle, so a bank that comes early is a landing, never a rock in
     the steps. {ax: 0 climbing along x, 1 along y; sg: toward more or less of it; a0: its foot, a1: its head (px along); c0, c1:
     across it; h: its treads' heights from its foot; base: its sides' foot}. Never two across each other on one tile or on tiles
     side by side: the higher kept. {list, by: tile -> its flights, W}) */
  static flights(S){const L=S.lay,K=WORLD3D.steps,T=TILE,W=S.W,H=S.H,F={list:[],by:new Map(),W};if(!L||(L.liftAt(0,0),!L.lifts))return F;
    const st=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&sceneAt(S,x,y)===S_PATH&&!L.ring[y*W+x],G=new Map(),all=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!st(x,y))continue;
      for(const ax of [0,1]){const u=x+1-ax,v=y+ax;if(!st(u,v))continue;const d=L.liftOf(u,v)-L.liftOf(x,y);if(Math.abs(d)<K.min)continue;
        const k=ax+','+(d>0?1:-1)+','+(ax?y:x);if(!G.has(k))G.set(k,[]);G.get(k).push(ax?x:y)}}
    for(const [k,cs] of G){const [ax,sg,s]=k.split(',').map(Number);cs.sort((a,b)=>a-b);
      for(let i=0,j;i<cs.length;i=j){j=i+1;while(j<cs.length&&cs[j]===cs[j-1]+1)j++;
        // (m: the low tile's middle; over(t, f): the ground t px up the climb from it, its highest (f > 0) or lowest across the street)
        const m=(s+(sg>0?.5:1.5))*T,c0=cs[i]*T,c1=(cs[j-1]+1)*T,over=(t,f)=>{let v=f>0?-1e9:1e9;for(let c=c0+2;c<c1;c+=4){const l=ax?L.liftAt(c,m+sg*t):L.liftAt(m+sg*t,c);v=f>0?Math.max(v,l):Math.min(v,l)}return v};
        const lo=over(0,-1),hi=over(T,1),rise=hi-lo;if(rise<K.min)continue;let crest=T;while(crest>1&&over(crest-1,1)>=hi-1)crest--;
        const run=clamp(rise*K.run,6,crest+T/2),t0=crest-run,n=clamp(Math.round(rise/K.rise),2,K.most),h=[];
        for(let q=0;q<n;q++)h.push(Math.max(lo+rise*(q+1)/n,over(t0+run*(q+.5)/n,1)+K.lip,q?h[q-1]:-1e9));
        const tiles=[];for(let c=cs[i];c<cs[j-1]+1;c++)for(const e of [s,s+1])tiles.push(ax?e*W+c:c*W+e);
        all.push({ax,sg,a0:m+sg*t0,a1:m+sg*crest,run,c0,c1,n,h,base:Math.min(lo,over(t0,-1))-K.skirt,rise,tiles})}}
    const own=new Map(),near=i=>[i,i-1,i+1,i-W,i+W];all.sort((a,b)=>b.rise-a.rise);
    for(const f of all){if(f.tiles.some(i=>near(i).some(k=>own.has(k)&&own.get(k)!==f.ax)))continue;F.list.push(f);for(const i of f.tiles){own.set(i,f.ax);if(!F.by.has(i))F.by.set(i,[]);F.by.get(i).push(f)}}
    return F}
  // (how high the flight's tread under scene px (x, y) stands; -Infinity where no flight is)
  static at(F,x,y){const L=F&&F.by.get(Math.floor(y/TILE)*F.W+Math.floor(x/TILE));if(!L)return -Infinity;let v=-Infinity;
    for(const f of L){const al=((f.ax?y:x)-f.a0)*f.sg,ac=f.ax?x:y;if(al>=0&&al<=f.run&&ac>=f.c0&&ac<=f.c1)v=Math.max(v,f.h[Math.min(f.n-1,Math.floor(al*f.n/f.run))])}return v}
  // (the street's own colour under the flights: the mean of the px the 2D paints at their feet, [r, g, b]; null with none)
  static paving(S,F){const c=sceneCv(S,true),g=c.getContext('2d'),top=S.cvTop||0,m=[0,0,0];let n=0;
    for(const f of F.list){const al=f.a0-f.sg*3,ac=(f.c0+f.c1)/2,x=Math.round(f.ax?ac:al),y=Math.round(f.ax?al:ac),r=y+top-Math.round(sceneLift(S,x,y));if(x<2||r<2||x>c.width-3||r>c.height-3)continue;
      const d=g.getImageData(x-2,r-2,4,4).data;for(let i=0;i<d.length;i+=4){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2];n++}}
    return n?m.map(v=>v/n):null}
  /* (their sheet, 32 by 8: its left half a tread from its nosing back (lit at its edge, worn; boards on timber; snow in the frost),
     its right half a riser and a side, down from the shade under the nosing in courses of blocks (logs on timber), again every 8 px;
     its stone toward the street's own paving (tint) by WORLD3D.steps.tint) */
  static sheet(S,tint){const look=PX.MODEL_LOOK&&PX.MODEL_LOOK[S.cul]||{},fort=look.fort||'stone',wood=S.wall<2||BATTLEMENTS.wood.includes(fort),hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),
      mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)),k=WORLD3D.steps.tint,
      // (a ramp toward the paving: the street's own stone, its steps a little lighter than it and its risers darker)
      rp=m=>(PX.modelRamp&&PX.modelRamp(m)||WallWalk.look(m).map(hx)).map(c=>tint&&!wood?mix(c,tint,k):c),
      R=rp(wood?'log':fort),RP=wood?rp('plank'):R,dr=SETTLE_ART.dress[S.clim||'grass'],snow=S.clim==='frost'&&dr?dr.ramp.map(hx):null,sd=S.seed|0,h=(x,y,s)=>hash(x,y,sd*31+s);
    return mkc(32,8,g=>{const id=g.createImageData(32,8),P=id.data,put=(x,y,c)=>{const o=(y*32+x)*4;P[o]=c[0];P[o+1]=c[1];P[o+2]=c[2];P[o+3]=255};
      for(let y=0;y<8;y++)for(let x=0;x<16;x++){let c=wood?(x%6===5?mix(RP[1],RP[2],.45):h(x/6|0,y>>1,5)<.5?mix(RP[0],RP[1],.35):RP[0]):h(x,y,1)<.1?mix(R[0],R[1],.35):R[0];
        if(y===0)c=mix(c,[255,255,255],.28);if(snow&&y>0)c=mix(snow[0],snow[1],h(x,y,8)<.25?.6:0);put(x,y,c);
        const r=y%4,cr=y>>2,o=(cr%2)*3,t=h((x+o)/7|0,cr,3);let d=wood?[R[3],R[0],R[1],R[2]][r]:mix(t<.33?mix(R[1],R[0],.25):t<.66?R[1]:mix(R[1],R[2],.22),R[2],.22);
        if(!wood&&(r===3||(x+o)%7===0))d=mix(R[2],R[1],.3);if(!wood&&y===0)d=mix(d,R[3],.45);put(16+x,y,d)}
      g.putImageData(id,0,0)})}
  // (the flights' solid, one mesh: a tread and the riser under its low edge a tile of its width at a time, its sides, its back)
  static street(V,U,S,F){if(!F.list.length)return null;const T=THREE,W=TILE,Q=quadSoup(),e=.02;
    for(const f of F.list){const pt=(al,ac,h)=>f.ax?[ac,h,al]:[al,h,ac],run=f.run/f.n,top=f.h[f.n-1],U0=[e,W-e,W-e,e];
      for(let j=0;j<f.n;j++){const a=f.a0+f.sg*run*j,b=a+f.sg*run,h=f.h[j],lo=j?f.h[j-1]:f.base,s0=(run*j)%W,s1=s0+run;
        for(let c=f.c0;c<f.c1;c+=W){Q.quad([pt(a,c,h),pt(a,c+W,h),pt(b,c+W,h),pt(b,c,h)],(x,u,z,q)=>[U0[q],q<2?e:Math.min(run,8)-e]);
          Q.quad([pt(a,c,h),pt(a,c+W,h),pt(a,c+W,lo),pt(a,c,lo)],(x,u,z,q)=>[W+U0[q],q<2?e:h-lo])}
        for(const c of [f.c0,f.c1])Q.quad([pt(a,c,h),pt(b,c,h),pt(b,c,f.base),pt(a,c,f.base)],(x,u,z,q)=>[W+clamp(q===0||q===3?s0:s1,e,W-e),q<2?1:1+h-f.base])}
      for(let c=f.c0;c<f.c1;c+=W)Q.quad([pt(f.a1,c,top),pt(f.a1,c+W,top),pt(f.a1,c+W,f.base),pt(f.a1,c,f.base)],(x,u,z,q)=>[W+U0[q],q<2?1:1+top-f.base])}
    const tex=V.tex(Steps3D.sheet(S,Steps3D.paving(S,F)));tex.wrapT=T.RepeatWrapping;const m=new T.Mesh(Q.geo(32,8),V.veiled(new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}),U));
    m.castShadow=m.receiveShadow=true;m.userData={bld:true,flights:F};return m}
}
class Town3D{
  constructor(V){const sc=ownScene(this,V,0x0b0d14);this.dk=-1;this.walls=new Walls3D(V,this.U);this.tape=new Tape();this.tape.k=1;this.tape.fades=true;
    const o={K:1,scene:sc,U:this.U,light:this.light};this.market=new Market3D(V,sc,this.U);this.fires=new Fire3D(V,sc,this.U);this.trees=new Trees3D(V,sc,this.U);this.plants=new Plants3D(V,sc,this.U);this.still=new Sheet3D(V,'tstill',o);this.movers=new Sheet3D(V,'tmovers',{...o,cast:true});this.S=null;this.parts=[];this.modeled=new Set()}
  // (the town made: its ground, each point as high as its land and its picture where drawScene paints it (up by that lift); its pieces
  //  with a model, a mesh a module and an instance a piece, at a picture px a scene px (twice the map's: a scale of two))
  make(S){const T=THREE,V=this.V;for(const m of this.parts){this.scene.remove(m);if(m.isInstancedMesh)m.dispose();if(m.userData.bld)dropMesh(m);else if(m.userData.own)m.geometry.dispose()}this.parts=[];this.modeled.clear();this.S=S;this.dk=-1;
    const c=this.cv=sceneCv(S,true),top=S.cvTop||0,W=S.W*TILE,H=S.H*TILE,st=2*WORLD3D.step,nx=Math.ceil(W/st),ny=Math.ceil(H/st),pos=new Float32Array((nx+1)*(ny+1)*3),uv=new Float32Array((nx+1)*(ny+1)*2),idx=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*st),y=Math.min(H,j*st),L=sceneLift(S,x,y),k=j*(nx+1)+i;pos.set([x,L,y],k*3);uv.set([x/c.width,1-(y-L+top)/c.height],k*2)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(this.tex)this.tex.dispose();this.tex=V.tex(c);const ground=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial({map:this.tex}),this.U,false,true));ground.receiveShadow=true;ground.userData={ground:true,own:true};let lo=1e9,hi=-1e9;for(let q=1;q<pos.length;q+=3){lo=Math.min(lo,pos[q]);hi=Math.max(hi,pos[q])}ground.castShadow=hi-lo>=WORLD3D.shade.hill;stopsAsLand(ground);this.ground=ground;this.parts.push(ground);
    // (a cut corner's strips one instance of its corner's model at their mean lift, as Walls3D.make)
    const by=new Map(),band=new Map(),lift=q=>sceneLift(S,q.px+q.img.width/2,q.y);for(const q of S.props)if(q.mod&&q.mod.R&&!q.room&&!Portal3D.overlay(q)){const b=q.mod.band;
      if(b){if(band.has(b)){band.get(b).push(q);continue}band.set(b,[q])}const k=q.mod.own?b:q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const m=new T.Matrix4();for(const list of by.values()){const d=list[0].mod,M=this.walls.mod(d.R,!!d.band,d.own);if(!M)continue;const I=stopsLight(new T.InstancedMesh(M.geo,M.mat,list.length));I.castShadow=I.receiveShadow=true;
      if(d.own||d.R.transient)I.userData.bld=true;
      list.forEach((q,i)=>{const L=q.mod.band?band.get(q.mod.band):[q];m.makeScale(2,2,2);m.setPosition(q.px-q.mod.dx,Math.round(L.reduce((s,p)=>s+lift(p),0)/L.length),q.py-q.mod.dy);I.setMatrixAt(i,m);for(const p of L)this.modeled.add(p)});cullBy(I);this.parts.push(I)}
    const town=townBy(S.ref);this.projects=[];
    this.doors=new Map();this.market.begin();
    const height=(x,z)=>sceneLift(S,x,z);
    this.market.fences.town(S,height);
    this.plants.begin();
    for(const p of S.flowers)this.plants.place(p,height(p.x,p.y),1.5,true);
    this.plants.end();
    for(const b of S.blds){if(!b.pic)continue;
      if(b.k==='nook'&&b.lot.st==='built'&&Market3D.types.has(b.type)){
        this.market.lot(b.lot,b.px+b.n/2,b.py+b.n/2,b.n,height);this.modeled.add(b);continue
      }
      const model=sceneBldModel(S,b),stage=Worksite3D.stage(town,b.lot);
      const M=Worksite3D.building(V,model,b.px,b.py,b.n,this.U,stage);if(!M)continue;
      M.position.y=Math.round(sceneLift(S,b.px+b.pic.width/2,(b.y+b.h)*TILE-1));M.userData.bld=true;this.parts.push(M);this.modeled.add(b);
      if(M.userData.deck)this.projects.push({mesh:M,lot:b.lot});
      if(stage&&stage!=='upgrade')continue;
      if(M.userData.market)this.market.yard(M);
      if(b.hall&&!b.dark)this.market.hall(M,b.lot?.seed??S.seed,1.4,height,town.T.tabs.includes('jobs'));
      const p=!b.dark&&Fire3D.mount(model,b.n,b.lot?.id??b.x+b.y*7);
      if(p)this.doors.set(b,{...p,x:p.x+M.position.x,y:p.y+M.position.y,z:p.z+M.position.z})
    }
    const batch=new PropBatch3D();
    this.trees.begin();
    for(const q of S.props)if(q.deco&&(q.deco.k==='stall'||Market3D.types.has(q.deco.type))){
      const d=q.deco,wide=d.k==='stall',x=(d.x+(wide?1:.5))*TILE,z=(d.y+.5)*TILE;
      this.market.place(wide?'stall':d.type,x,height(x,z),z,S.seed+d.v,wide?1.5:1);
      this.modeled.add(q)
    }else if(q.img?.tree){
      this.trees.add(q.img.tree,q.px+q.img.width/2,q.y,lift(q),q.img.height-4);
      this.modeled.add(q)
    }else if(q.model){
      const up=lift(q);
      if(q.model.k==='rock')batch.rock(q.px+q.img.width/2,q.y,up,q.img.width*.8,q.img.height*.75,S.clim);
      else{
        const M=modelMesh(V,q.model,q.px,q.py,q.model.cell,this.U);if(!M)continue;
        M.position.y=up;M.userData.bld=true;this.parts.push(M)
      }
      this.modeled.add(q)
    }
    this.market.end();this.trees.end();
    const rocks=batch.mesh(V,this.U);if(rocks){rocks.userData.bld=true;this.parts.push(rocks)}
    // (its steps: the stairs up its walls solids, their pictures not stood; its streets' flights)
    const ww=typeof WallWalk!=='undefined'?WallWalk.of(S):null;for(const c of ww?ww.stairs:[])if(c.ent){this.parts.push(Steps3D.wall(V,this.U,c));this.modeled.add(c.ent)}
    this.flights=Steps3D.flights(S);const fm=Steps3D.street(V,this.U,S,this.flights);if(fm)this.parts.push(fm);
    for(const o of this.parts)this.scene.add(o)}
  // (its night as drawScene lays it over the town (sceneNight), on sheets the town's size, once on black and once on grey: its veil
  //  (Veil3D's way); made again as the dark deepens; the windows' glow with it)
  //  (under the day's own light (WORLD3D.light.real: lit) nothing is laid over it: its dark is the sky's and its lights are lamps)
  veil(S){const dk=typeof darkness==='function'?darkness():0,real=WORLD3D.light.real;if(Math.abs(dk-this.dk)<.004&&real===this.real)return;this.dk=dk;this.real=real;const top=S.cvTop||0,w=S.W*TILE,h=S.H*TILE+top;
    veilOver(this,0,-top,w,h,WORLD3D.townVeil,()=>{if(!real)sceneNight(S,dk,0,-top,w,h)});for(const m of this.parts)if(m.userData.bld)glowAt(m,dk)}
  /* (the town under the hour's light (view3d.js sky) and its lights (S.lights: its lamps, its doors', its towers') as lamps where
     they stand, lamps.up over the ground under each, and its buildings' windows (light.win), by the darkness; off, the day's fixed
     light and no lamp) */
  lit(S,dep,o){const V=this.V,L=WORLD3D.light,Q=L.lamps,W=L.win,dk=typeof darkness==='function'?darkness():0;
    const out=[],fire=this.fires;
    fire.begin();
    for(const l of S.lights||[]){
      const door=this.doors.get(l.door);
      if(l.post!=null||door){
        const {x,y,z,k,angle}=door||{x:l.x,y:sceneLift(S,l.x,l.post)+13,z:l.post,k:1,angle:0};
        const s=dk*(.88+.22*fireNoise(fire.t*1.4,x+z*7));
        fire.lamp(x,y,z,k,angle,s,!door);
        if(s>0)out.push({x,y,z,r:l.r*Q.town,s})
      }else if(dk>0){
        const d=dep(l.x,l.y+Q.up);
        out.push({x:l.x,y:d-l.y,z:d,r:l.r*Q.town,s:dk,c:l.col?lampCol(l.col):null})
      }
    }
    fire.end();
    if(!L.real){if(this.sun.userData.way){this.sun.userData.way=null;this.sun.intensity=L.sunI;this.sun.color.setHex(L.sun);this.hemi.intensity=L.hemi;this.hemi.color.setHex(L.sky);this.hemi.groundColor.setHex(L.ground);this.light.setRGB(1,1,1);V.setLamps(this.U,[])}return}
    V.sky(this,Clock.frac,dk*L.night.town);
    // (its buildings' windows near the view's middle: buildings3d.js windowLamps)
    if(dk>0&&W.on){let n=out.length,i=0;for(const m of this.parts){const w=m.userData.wins,P=m.position;i++;if(!w||!w.length||Math.abs(P.x-o.fx)>W.near||Math.abs(P.z-o.fz)>W.near)continue;n=windowLamps(out,n,w,P,1,dk,i,W.town)}}
    V.setLamps(this.U,out,o.fx,o.fz);V.stops(this.scene,this.U,o,SCENE_ZOOM,VW,VH,this.holesF||(this.holesF=()=>this.holes()))}
  // (its gateways, for what stops a lamp (View3D stops): each gate's tiles at their ground's height)
  holes(){const S=this.S,T=TILE,D=S&&S.lay&&S.lay.def;return(S&&S.gates||[]).map(g=>{const L=sceneLift(S,(g.x+g.w/2)*T,(g.y+g.h/2)*T),q=D&&D.at?gateTops(D,g,T/16):null;return q?[g.x*T,g.y*T,g.w*T,g.h*T,L,L+q[0],L+q[1]]:[g.x*T,g.y*T,g.w*T,g.h*T,L]})}
  // (a frame of the town: where a point of the screen as drawScene draws it is in 3D, for what it draws over it (World3D lay))
  frame(S,cam,race,now){if(S!==this.S||sceneCv(S,true)!==this.cv)this.make(S);const V=this.V,Z=SCENE_ZOOM,vw=VW/Z,vh=VH/Z;V.fit();
    const town=townBy(S.ref);V.wind.update(town.x,town.y,now/1000);
    const dep=(x,y)=>{let d=y;for(let k=0;k<4;k++)d=y+sceneLift(S,x,d);return d},o=V.aim(this.cam,cam.x+vw/2,cam.y+vh/2,dep,Z);this.lit(S,dep,o);V.sunAt(this.sun,o,Z,VW,VH,this.U);this.veil(S);
    this.figures(S,race,now);V.men(this.movers,this.sun,o,Z,this.cam,VW,VH,this.U);V.draw(this.scene,this.cam);ctx.clearRect(-2,-2,VW+4,VH+4);return(X,Y)=>o.P(X/Z+cam.x,Y/Z+cam.y)}
  // (each that stands drawn onto the tape about its foot, as high as drawScene draws it, and stood there)
  figures(S,race,now){const t=this.tape,was=ctx,K=WORLD3D.reach,T0=townBy(S.ref);this.liftF=(x,y)=>sceneLift(S,x,y);DRESS.clim=dressClimAt(T0.x,T0.y);
    const list=sceneEnts(S,q=>!this.modeled.has(q)&&!Portal3D.overlay(q));
    for(const {mesh,lot} of this.projects)Worksite3D.crew(mesh,T0,lot,2,(x,y,L,draw)=>list.push({x,y,L,worker:draw}));
    try{for(const o of list){if(o.bld&&this.modeled.has(o.bld)||this.modeled.has(o))continue;const f=o.worker?o:this.foot(S,o);t.begin(f.ox??f.x,f.dy===undefined?f.y-f.L:f.dy);ctx=t.ctx;try{if(o.worker)o.worker(f.x,f.y-f.L);else sceneEnt(S,o,race,now)}catch(e){}finally{ctx=was}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      const cast=!(o.bld||o.prop);(cast?this.movers:this.still).add({x:f.x,y:f.y,lift:f.L,tilt:cast?groundTilt(this.liftF,f.x,f.y,f.L):null,box:b,ops:t.ops,marks:t.marks,fade:t.fade,sig:f.x+','+f.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was;DRESS.clim=null}
    this.still.end();this.movers.end()}
  // (where one stands and how high drawScene draws it, scene px)
  foot(S,o){const up=(x,y)=>Math.round(sceneLift(S,x,y));if(o.bld){const b=o.bld,x=b.px+b.pic.width/2;return{x,y:o.y,L:up(x,o.y)}}
    if(o.prop){const x=o.px+o.img.width/2;return{x,y:o.y,L:up(x,o.y)}}
    // (you on a stair: on its tread, at your own ground line; one on a street's flight on its tread. dy: where the 2D draws his feet)
    if(o.on&&o.on.k==='climb'&&S.walls){const c=o.on.st,q=S.walls.at(c,o.on.u,o.on.from);return{x:q.x,y:q.gy,L:Math.max(q.gz,Steps3D.tread(c,q.x,q.gy)),dy:q.gy-q.gz}}
    const l=sceneLift(S,o.x,o.y);if(o.sentry){const m=Town3D.walkMid(S,o);return{x:m[0],y:m[1],L:o.z-SETTLE_ART.back+l,ox:o.x,dy:o.y-o.z-l}}
    const L=(o.z||0)+(o.on?0:l);return{x:o.x,y:o.y,L:o.on?L:Math.max(L,Steps3D.at(this.flights,o.x,o.y)),dy:o.y-L}}
  /* (a sentry's feet in plan: the middle of his wall's walk, its line's half tile with its outer half's (lay.fore, lay.host), on
     its deck (his z less SETTLE_ART.back, the px the 2D draws him back from its edge). The owner, 2026-12-16, "Ensure that the
     sprite is not look like floating": he stood at his depth line, the south edge of its line's half tile, back px over its deck:
     a north wall's man before its inner face with nothing under him, the others over their deck) */
  static walkMid(S,o){const L=S.lay,W=S.W,T=TILE,x=Math.floor(o.x/T),y=Math.floor((o.y-1)/T);let x0=x,x1=x,y0=y,y1=y;
    if(L&&L.fore&&L.host)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,j=v*W+u;if(u<0||v<0||u>=W||v>=W||!L.fore[j]||L.host[j]!==y*W+x)continue;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
    return[(x0+x1+1)*T/2,(y0+y1+1)*T/2]}
  // (the town's ground under a point of the screen, scene px)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);const h=this.ground&&r.intersectObject(this.ground,false)[0];return h?{x:h.point.x,y:h.point.z}:null}
}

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
  // (arena A made: its solid on the bare picture, its gatehouse where the 2D draws it, its crowd on a sheet of its own)
  make(A){this.drop();this.a=A;const T=THREE,F=this.F,V=F.V,S=A.stood(),{pos,uv,col,idx}=Arena3D.solid(A,S.bare.height,S.dy),g=new T.BufferGeometry(),k=ARENA3D.shade;
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial({map:V.tex(S.bare),side:T.DoubleSide,alphaTest:.5,vertexColors:true}),F.U));m.castShadow=m.receiveShadow=true;this.parts.push(stopsLight(m));
    let gate=null;try{const M=PX.buildingModel({culture:A.o.culture,type:'gatehouse',seed:A.o.seed,env:A.o.climate});gate=modelMesh(V,M,Math.round(BW/2-M.img.width/2),A.top-4-TourneyArena.footOf(M.img),M.img.width,F.U)}catch(e){console.warn('3D arena: gate',e)}
    if(gate)this.parts.push(gate);for(const o of this.parts)F.scene.add(o);
    const [MX,MY]=TOURNEY_ARENA.margin,W=S.folk.width,H=S.folk.height,C=this.cards=new Cards3D(V,V.tex(this.fcv=mkcv(W,H)),{scene:F.scene,U:F.U,light:this.light=new T.Color(k,k,k)});this.folk=S.folk;this.t=-1;C.begin();
    for(const [x,up,z,s] of Arena3D.crowd(A))C.put(x,up,z,-2.5,2.5,0,9,(s.x+MX)/W,(s.x+MX+5)/W,1-(s.y+7+MY)/H,1-(s.y-2+MY)/H);
    C.end()}
  // (a frame of it: its crowd watching the bout, and its arms on its sheet again when their pace comes round)
  tick(){const A=this.a;if(!A||!this.cards)return;const now=performance.now()/1000,q=Math.floor(now*ARENA3D.pace);A.crowd.watch(now);this.light.copy(this.F.light).multiplyScalar(ARENA3D.shade);if(q===this.t)return;this.t=q;
    const [MX,MY]=TOURNEY_ARENA.margin,c=this.fcv,g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.drawImage(this.folk,0,0);
    g.translate(MX,MY);A.crowd.draw(g,-MX,-MY,BW+MX,BH+MY,now);this.cards.tex.needsUpdate=true}
  // (its flags, fluttering as the 2D draws them: the banners on the sand at the far wall's foot, the pennants on its top)
  flags(F,t){const A=this.a;if(!A)return;const now=performance.now()/1000,was=ctx;
    try{for(const f of A.flags||[]){const fr=Math.floor(now*2+f.i*.37)%2,s=bannerSprite(f.b,fr),up=f.b.k==='pennant'?ARENA3D.wall:0,z=up?f.y+up:f.y+2;t.begin(f.x,z-up);ctx=t.ctx;ctx.drawImage(s,f.x-s.px,z-up-s.py);ctx=was;
      if(t.box&&t.ops.length)F.men.add({x:f.x,y:z,lift:up,box:t.box,ops:t.ops,sig:'flag'+f.i+fr})}}
    finally{ctx=was}}
}

/* A fight on a field of its own (not on the map: render.js drawBattle) in 3D, on the view's canvas at the map's turn, as the town is.
   Its ground (fieldBase, fieldEdges) a plane kept while it does not change; what lies flat on it (fieldFlat: its water, the fallen,
   the rings, lines and zones) on a sheet over the camera's view and round it, made each frame; its men, mounts and obstacles stood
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
    this.trees=new Trees3D(V,sc,this.U);
    this.men=new Sheet3D(V,'fmen',{scene:sc,U:this.U,light:this.light,cast:true});this.lists=new Arena3D(this);this.fcv=mkcv(1,1);this.ftex=V.tex(this.fcv);
    const plane=(map,y,o={})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));g.setIndex([0,2,1,1,2,3]);
      const m=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial(Object.assign({map},o)),this.U));m.receiveShadow=true;m.userData.y=y;sc.add(m);return m};
    this.ground=stopsAsLand(plane(null,0));this.flat=plane(this.ftex,.05,{transparent:true,depthWrite:false});this.flat.renderOrder=1;this.planes=[this.ground.geometry,this.flat.geometry];this.hills=null}
  // (the ground's shape: its hills' grid (FieldHills), or the flat plane; what lies flat is laid on the same shape, its sheet's
  //  box found by the sheet's own offset: flatOn)
  rise(H){const G=this.ground,F=this.flat,[g0,f0]=this.planes;if(this.hills)G.geometry.dispose();this.hills=H;G.geometry=H?H.geometry():g0;G.castShadow=!!H;F.geometry=H?G.geometry:f0;F.position.y=H?F.userData.y:0;
    if(!H){this.ftex.repeat.set(1,1);this.ftex.offset.set(0,0)}
    if(this.cliff){this.scene.remove(this.cliff);dropMesh(this.cliff);this.cliff=null}const cg=H&&H.cliffs();if(!cg)return;
    const T=THREE,tx=this.V.tex(cliffRock(B.env&&B.env.c));tx.wrapS=tx.wrapT=T.RepeatWrapping;
    this.cliff=new T.Mesh(cg,this.V.veiled(new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),this.U));this.cliff.receiveShadow=true;this.scene.add(stopsAsLand(this.cliff))}
  // (the ground's height at a field point, px)
  up(x,y){return this.hills?this.hills.at(x,y):0}
  get upF(){return this.upG||(this.upG=(x,y)=>this.up(x,y))}
  // (a plane's corners over box (x, y, w, h), up y)
  lay(m,x,y,w,h){const a=m.geometry.attributes.position,u=m.userData.y;a.array.set([x,u,y,x+w,u,y,x,u,y+h,x+w,u,y+h]);a.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeVertexNormals()}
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
    try{
      fieldBase();
      if(this.props){this.scene.remove(this.props);dropMesh(this.props)}
      const batch=new PropBatch3D();
      // (what stands on a cave's floor taken off its picture, the last painted first: its chests models, the rest stood in things)
      const S=this.art?this.art.stood:[];for(let i=S.length-1;i>=0;i--)g.drawImage(S[i].under,S[i].x0,S[i].y0);
      for(const {x,y} of L?.chests||[])batch.chest(x,y);
      for(const o of B.obs||[])if(o.kind==='rock'&&o.r>0)batch.rock(o.x,o.y,this.up(o.x,o.y),2*o.r,1.4*o.r,B.env.c);
      this.props=batch.mesh(this.V,this.U);if(this.props)this.scene.add(this.props)
      fieldEdges()
    }finally{ctx=was;CAM_WIDE=null}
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
  frame(V,Cz){const c=bcam(),q=V.k,cx=Math.round(c.x*Cz*q)/(Cz*q),cy=Math.round(c.y*Cz*q)/(Cz*q),vw=V.w/Cz,vh=V.h/Cz,W=this.V;W.fit();
    if(B.interior)W.wind.still();else W.wind.update(P.x,P.y,performance.now()/1000,B.env?.w||'clear');
    const o=W.aim(this.cam,cx+vw/2,cy+vh/2,(x,y)=>y,Cz,V.w,V.h);this.lit(o,Cz,V);W.sunAt(this.sun,o,Cz,V.w,V.h,this.U);this.base();this.lists.tick();if(this.cutU){const e=this.cam.matrixWorld.elements;this.cutU.look.value.set(-e[8],-e[9],-e[10]).normalize()}
    // (the camera's view and round it, as far as a turned view sees: what lies flat drawn there, its men stood, its fog laid)
    const M=WORLD3D.fieldWide*Math.max(vw,vh),x0=Math.max(0,cx-M),y0=Math.max(0,cy-M),w=Math.min(BW,cx+vw+M)-x0,h=Math.min(BH,cy+vh+M)-y0;
    CAM_WIDE={x:x0,y:y0,w,h,z:Cz};try{this.flatOn(x0,y0,w,h,Math.min(2,Cz*q,WORLD3D.fieldFlat/Math.max(w,h)));this.figures(Cz*q,cx,cy,Cz);
      veilOver(this,x0,y0,w,h,WORLD3D.veil.res,()=>fogDraw())}finally{CAM_WIDE=null}
    W.men(this.men,this.sun,o,Cz,this.cam,V.w,V.h,this.U);W.draw(this.scene,this.cam);this.on=true;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();
    // (a point of a hill shown at its height)
    this.P=(X,Y)=>{const x=X/Cz+cx,y=Y/Cz+cy,q=o.P(x,y),u=this.up(x,y);if(u){q[0]+=u*o.up[0];q[1]+=u*o.up[1]}return q};return this.P}
  flatOn(x,y,w,h,r){const c=this.fcv,W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r));if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.ftex.dispose()}
    const g=c.getContext('2d'),was=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;try{fieldFlat(false,'flat')}catch(e){console.warn('3D field: flat',e)}finally{ctx=was}
    // (on hills the sheet lies on the ground's own grid, the whole field's: its box by its offset, its rim cleared so none of it shows past the box)
    if(this.hills){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,1);g.clearRect(0,H-1,W,1);g.clearRect(0,0,1,H);g.clearRect(W-1,0,1,H);this.ftex.repeat.set(BW/w,BH/h);this.ftex.offset.set(-x/w,1-(BH-y)/h)}
    else this.lay(this.flat,x,y,w,h);this.ftex.needsUpdate=true}
  // (each that stands drawn onto the tape about its foot and stood there; a leader's name plate put where drawBattle draws it (s
  //  device px a field px, the camera at cx, cy) for namePlates under lay)
  figures(s,cx,cy,Cz){const t=this.tape,k=t.k,was=ctx,K=WORLD3D.reach,NP=NAME_PLATE.q,N=NAME_PLATE,w=FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth,r=w&&cv.width?w/cv.width:1,q=bview().k;
    this.trees.begin();
    try{for(const o of battleEnts()){
      if(o.kind==='rock'&&o.r>0)continue;
      const tree=o.dk===1?o.s?.tree:o.kind==='tree'?obstacleLook(o).s.tree:null;
      if(tree){
        this.trees.add(tree,o.x,o.y,this.up(o.x,o.y),28,o.dk?(o.al??1)*TREE_A:(OBFADE.get(o)??1));
        continue
      }
      const n=NP.length;t.begin(o.x,o.y);ctx=t.ctx;try{drawFieldEnt(o)}catch(e){}finally{ctx=was}
      for(let i=n;i<NP.length;i++){const p=NP[i];p.x=q*Cz*(p.x/k-cx);p.y=q*Cz*(p.y/k-cy);p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      const up=this.up(o.x,o.y);this.men.add({x:o.x,y:o.y,lift:up,tilt:this.hills?groundTilt(this.upF,o.x,o.y,up):null,box:b,ops:t.ops,marks:t.marks,sig:o.x+','+o.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was}
    this.trees.end();this.things(t);this.lists.flags(this,t);this.men.end()}
  // (what stands on a cave's floor (battle/interior.js InteriorArt stand: its stalagmites and stones, a cellar's crates, a camp's
  //  stakes, tents and plunder), each its own picture on its foot, turned to the camera as a man is; its chests are models (base))
  things(t){const S=this.art?this.art.stood:[],was=ctx;
    try{S.forEach((s,i)=>{if(!s.pic)return;t.begin(s.x,s.y);ctx=t.ctx;ctx.drawImage(s.pic,s.x0,s.y0);ctx=was;if(t.box&&t.ops.length)this.men.add({x:s.x,y:s.y,lift:0,box:t.box,ops:t.ops,sig:'std'+i+','+s.x+','+s.y})})}
    finally{ctx=was}}
  // (the field's ground under a point of the screen, field px: the camera's ray onto it, onto a hill at its height)
  at(p){const T=THREE,V=bview(),r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/V.w-1,1-2*p.y/V.h),this.cam);const h=new T.Vector3(),pl=new T.Plane(new T.Vector3(0,1,0),0);if(!r.ray.intersectPlane(pl,h))return null;
    for(let i=0;this.hills&&i<4;i++){pl.constant=-this.up(h.x,h.z);if(!r.ray.intersectPlane(pl,h))return null}return{x:h.x,y:h.z}}
}
