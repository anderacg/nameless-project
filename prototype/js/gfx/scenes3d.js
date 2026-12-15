'use strict';
/* The walked town (scene/scene.js) in 3D, on the map's canvas at the map's turn: its painted ground (sceneCv) laid on its heights
   (MapLayout liftAt), its walls and towers the map's models (Walls3D's modules, at a scene px a picture px), the rest stood on its feet
   as drawScene draws it (sceneEnt): its props on a sheet kept while they do not change, its folk on another. A unit a
   scene px; its buildings their models (modelMesh); no fog; its night its own veil (veil) */
// (a scene of its own on the view's canvas (the town, a field): its background, camera, the day's light and sun, and a veil of its
//  own (its sheets made by its owner; neutral until then))
function ownScene(o,V,bg){const T=THREE,L=WORLD3D.light,sc=o.scene=new T.Scene();o.V=V;sc.background=new T.Color(bg);o.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
  o.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);o.sun=new T.DirectionalLight(L.sun,L.sunI);o.sun.castShadow=World3D.pace.get('shadows');o.sun.shadow.mapSize.set(2048,2048);o.sun.shadow.bias=-.0004;o.sun.shadow.normalBias=.4;sc.add(o.hemi,o.sun,o.sun.target);
  o.light=new T.Color(1,1,1);o.va=mkcv(1,1);o.vg=mkcv(1,1);o.U={veilA:{value:V.raw(o.va)},veilG:{value:V.raw(o.vg)},veilR:{value:new T.Vector4(0,0,1,1)}};return sc}
// (a veil's two sheets (Veil3D's way) over box (x, y, w, h) at r px a unit: draw() onto each, on black and on mid grey)
function veilOver(o,x,y,w,h,r,draw){const W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r)),was=ctx,U=o.U;
  for(const [cv,base,u] of [[o.va,'#000',U.veilA],[o.vg,'#808080',U.veilG]]){if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;u.value.dispose();u.value=o.V.raw(cv)}
    const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;try{draw()}catch(e){}finally{ctx=was}u.value.needsUpdate=true}
  U.veilR.value.set(x,y,w,h)}
class Town3D{
  constructor(V){const sc=ownScene(this,V,0x0b0d14);this.dk=-1;this.walls=new Walls3D(V,this.U);this.tape=new Tape();this.tape.k=1;this.tape.fades=true;
    const o={K:1,scene:sc,U:this.U,light:this.light};this.still=new Sheet3D(V,'tstill',o);this.movers=new Sheet3D(V,'tmovers',o);this.S=null;this.parts=[];this.modeled=new Set()}
  // (the town made: its ground, each point as high as its land and its picture where drawScene paints it (up by that lift); its pieces
  //  with a model, a mesh a module and an instance a piece, at a picture px a scene px (the map's half: a scale of two))
  make(S){const T=THREE,V=this.V;for(const m of this.parts){this.scene.remove(m);if(m.isInstancedMesh)m.dispose();if(m.userData.bld)dropMesh(m);else if(m.userData.own)m.geometry.dispose()}this.parts=[];this.modeled.clear();this.S=S;this.dk=-1;
    const c=this.cv=sceneCv(S),top=S.cvTop||0,W=S.W*TILE,H=S.H*TILE,st=2*WORLD3D.step,nx=Math.ceil(W/st),ny=Math.ceil(H/st),pos=new Float32Array((nx+1)*(ny+1)*3),uv=new Float32Array((nx+1)*(ny+1)*2),idx=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*st),y=Math.min(H,j*st),L=sceneLift(S,x,y),k=j*(nx+1)+i;pos.set([x,L/C3,2*y],k*3);uv.set([x/c.width,1-(y-L+top)/c.height],k*2)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(this.tex)this.tex.dispose();this.tex=V.tex(c);const ground=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial({map:this.tex}),this.U));ground.receiveShadow=true;ground.userData={ground:true,own:true};this.ground=ground;this.parts.push(ground);
    // (a cut corner's strips one instance of its corner's model at their mean lift, as Walls3D.make)
    const by=new Map(),band=new Map(),lift=q=>sceneLift(S,q.px+q.img.width/2,q.y);for(const q of S.props)if(q.mod&&q.mod.R&&!q.room&&!Portal3D.overlay(q)){const b=q.mod.band;
      if(b){if(band.has(b)){band.get(b).push(q);continue}band.set(b,[q])}const k=q.mod.own?b:q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const m=new T.Matrix4();for(const list of by.values()){const d=list[0].mod,M=this.walls.mod(d.R,!!d.band,d.own);if(!M)continue;const I=new T.InstancedMesh(M.geo,M.mat,list.length);I.castShadow=I.receiveShadow=true;
      list.forEach((q,i)=>{const L=q.mod.band?band.get(q.mod.band):[q];m.makeScale(2,2,2);m.setPosition(q.px-q.mod.dx,Math.round(L.reduce((s,p)=>s+lift(p),0)/L.length)/C3,2*(q.py-q.mod.dy));I.setMatrixAt(i,m);for(const p of L)this.modeled.add(p)});cullBy(I);this.parts.push(I)}
    // (its buildings, each its model where drawScene draws its picture (sceneBld), up by its land; a burnt one stays a picture)
    for(const b of S.blds){if(!b.pic||b.lot&&b.lot.st==='ruined')continue;const M=modelMesh(V,sceneBldModel(S,b),b.px,b.py,b.n,this.U);if(!M)continue;
      M.position.y=Math.round(sceneLift(S,b.px+b.pic.width/2,(b.y+b.h)*TILE-1))/C3;M.userData={bld:true};this.parts.push(M);this.modeled.add(b)}
    const batch=new PropBatch3D();
    for(const q of S.props)if(q.model){
      const up=lift(q)/C3;
      if(q.model.k==='rock')batch.rock(q.px+q.img.width/2,q.y,up,q.img.width*.8,q.img.height*.75/C3,S.clim);
      else{
        const M=modelMesh(V,q.model,q.px,q.py,q.model.cell,this.U);if(!M)continue;
        M.position.y=up;M.userData.bld=true;this.parts.push(M)
      }
      this.modeled.add(q)
    }
    const rocks=batch.mesh(V,this.U);if(rocks){rocks.userData.bld=true;this.parts.push(rocks)}
    for(const o of this.parts)this.scene.add(o)}
  // (its night as drawScene lays it over the town (sceneNight), on sheets the town's size, once on black and once on grey: its veil
  //  (Veil3D's way); made again as the dark deepens; the windows' glow with it)
  veil(S){const dk=typeof darkness==='function'?darkness():0;if(Math.abs(dk-this.dk)<.004)return;this.dk=dk;const top=S.cvTop||0,w=S.W*TILE,h=S.H*TILE+top;
    veilOver(this,0,-top,w,h,WORLD3D.townVeil,()=>sceneNight(S,dk,0,-top,w,h));for(const m of this.parts)if(m.userData.bld)glowAt(m,dk)}
  // (a frame of the town: where a point of the screen as drawScene draws it is in 3D, for what it draws over it (World3D lay))
  frame(S,cam,race,now){if(S!==this.S||sceneCv(S)!==this.cv)this.make(S);const V=this.V,Z=SCENE_ZOOM,vw=VW/Z,vh=VH/Z;V.fit();
    const dep=(x,y)=>{let d=y;for(let k=0;k<4;k++)d=y+sceneLift(S,x,d);return d},o=V.aim(this.cam,cam.x+vw/2,cam.y+vh/2,dep,Z);V.sunAt(this.sun,o,Z);this.veil(S);
    this.figures(S,race,now);V.r.render(this.scene,this.cam);ctx.clearRect(-2,-2,VW+4,VH+4);return(X,Y)=>o.P(X/Z+cam.x,Y/Z+cam.y)}
  // (each that stands drawn onto the tape about its foot, as high as drawScene draws it, and stood there)
  figures(S,race,now){const t=this.tape,was=ctx,K=WORLD3D.reach,T0=townBy(S.ref);DRESS.clim=dressClimAt(T0.x,T0.y);
    try{for(const o of sceneEnts(S,q=>!this.modeled.has(q)&&!Portal3D.overlay(q))){if(o.bld&&this.modeled.has(o.bld))continue;const f=this.foot(S,o);t.begin(f.x,f.y-f.L);ctx=t.ctx;try{sceneEnt(S,o,race,now)}catch(e){}finally{ctx=was}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      (o.bld||o.prop?this.still:this.movers).add({x:f.x,y:f.y,lift:f.L/C3,box:b,ops:t.ops,fade:t.fade,sig:f.x+','+f.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was;DRESS.clim=null}
    this.still.end();this.movers.end()}
  // (where one stands and how high drawScene draws it, scene px)
  foot(S,o){const up=(x,y)=>Math.round(sceneLift(S,x,y));if(o.bld){const b=o.bld,x=b.px+b.pic.width/2;return{x,y:o.y,L:up(x,o.y)}}
    if(o.prop){const x=o.px+o.img.width/2;return{x,y:o.y,L:up(x,o.y)}}
    return{x:o.x,y:o.y,L:o.sentry?o.z+sceneLift(S,o.x,o.y):(o.z||0)+(o.on?0:sceneLift(S,o.x,o.y))}}
  // (the town's ground under a point of the screen, scene px)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);const h=this.ground&&r.intersectObject(this.ground,false)[0];return h?{x:h.point.x,y:h.point.z/2}:null}
}

/* A fight on a field of its own (not on the map: render.js drawBattle) in 3D, on the view's canvas at the map's turn, as the town is.
   Its ground (fieldBase, fieldEdges) a plane kept while it does not change; what lies flat on it (fieldFlat: its water, the fallen,
   the rings, lines and zones) on a sheet over the camera's view and round it, made each frame; its men, mounts and obstacles stood
   on their feet (battleEnts, drawFieldEnt); its fog of war its veil (fogDraw). The camera's view widened for them (CAM_WIDE:
   battle/camera.js). A unit a field px; a field of its own is flat (fieldLift 0) */
class Field3D{
  constructor(V){const T=THREE,sc=ownScene(this,V,0x07090e);this.tape=new Tape();this.tape.k=WORLD3D.fine;this.key=null;this.on=false;
    this.men=new Sheet3D(V,'fmen',{scene:sc,U:this.U,light:this.light});this.fcv=mkcv(1,1);this.ftex=V.tex(this.fcv);
    const plane=(map,y,o={})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));g.setIndex([0,2,1,1,2,3]);
      const m=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial(Object.assign({map},o)),this.U));m.receiveShadow=true;m.userData.y=y;sc.add(m);return m};
    this.ground=plane(null,0);this.flat=plane(this.ftex,.05,{transparent:true,depthWrite:false});this.flat.renderOrder=1}
  // (a plane's corners over box (x, y, w, h), up y)
  lay(m,x,y,w,h){const a=m.geometry.attributes.position,u=m.userData.y;a.array.set([x,u,2*y,x+w,u,2*y,x,u,2*(y+h),x+w,u,2*(y+h)]);a.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeVertexNormals()}
  // (the field's ground, made again when it changes: the whole field drawn as drawBattle draws it, its edges dimmed)
  base(){const L=fieldGroundLayer(),t=fieldTop(),b=fieldBot(),key=[L,BW,BH,t,b,B.obs];if(this.key&&key.every((v,i)=>v===this.key[i]))return;this.key=key;
    const r=Math.min(2,WORLD3D.fieldTex/Math.max(BW,BH)),c=mkcv(Math.ceil(BW*r),Math.ceil(BH*r)),g=c.getContext('2d'),was=ctx;g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,0,0);
    CAM_WIDE={x:0,y:0,w:BW,h:BH,z:r};ctx=g;
    try{
      fieldBase();
      if(this.props){this.scene.remove(this.props);dropMesh(this.props)}
      const batch=new PropBatch3D();
      for(const {x,y,under} of L?.chests||[]){g.drawImage(under,x-7,y-9);batch.chest(x,y)}
      for(const o of B.obs||[])if(o.kind==='rock'&&o.r>0)batch.rock(o.x,o.y,0,2*o.r,1.4*o.r,B.env.c);
      this.props=batch.mesh(this.V,this.U);if(this.props)this.scene.add(this.props)
      fieldEdges()
    }finally{ctx=was;CAM_WIDE=null}
    const m=this.ground.material;if(m.map)m.map.dispose();m.map=this.V.tex(c);m.needsUpdate=true;this.lay(this.ground,0,0,BW,BH);this.relief(B.interior)}
  /* (a cave's or cellar's rock (battle/interior.js InteriorLayout d at least 1) stood up its face's height (INTERIOR.face), on a
     grid of caveStep px, the field's ground over it: a point of rock shows the picture's row its face higher, so facing north it is
     the 2D picture, its faces where the picture paints them; lit as the floor, so as painted. None outside: the flat ground) */
  relief(L){const sc=this.scene;if(this.rock){sc.remove(this.rock);this.rock.geometry.dispose();this.rock=null}this.ground.visible=!L;if(!L)return;
    const T=THREE,s=WORLD3D.caveStep,F=INTERIOR.face,nx=Math.ceil(BW/s)+1,ny=Math.ceil(BH/s)+1,pos=new Float32Array(nx*ny*3),uv=new Float32Array(nx*ny*2),nm=new Float32Array(nx*ny*3),idx=[];
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=Math.min(BW,i*s),y=Math.min(BH,j*s),r=L.d(x,y)>=1?1:0,k=j*nx+i;
      pos[k*3]=x;pos[k*3+1]=r*F/C3;pos[k*3+2]=2*y;nm[k*3+1]=1;uv[k*2]=x/BW;uv[k*2+1]=1-Math.max(0,y-r*F)/BH;if(i&&j)idx.push(k-nx-1,k-1,k-nx,k-nx,k-1,k)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(nm,3));g.setIndex(idx);g.computeBoundingSphere();
    this.rock=new T.Mesh(g,this.ground.material);this.rock.receiveShadow=true;sc.add(this.rock)}
  // (a frame of the field: where a point of the screen as drawBattle draws it is in 3D, for what it draws over it (World3D lay))
  frame(V,Cz){const c=bcam(),q=V.k,cx=Math.round(c.x*Cz*q)/(Cz*q),cy=Math.round(c.y*Cz*q)/(Cz*q),vw=V.w/Cz,vh=V.h/Cz,W=this.V;W.fit();
    const o=W.aim(this.cam,cx+vw/2,cy+vh/2,(x,y)=>y,Cz,V.w,V.h);W.sunAt(this.sun,o,Cz,V.w,V.h);this.base();
    // (the camera's view and round it, as far as a turned view sees: what lies flat drawn there, its men stood, its fog laid)
    const M=WORLD3D.fieldWide*Math.max(vw,vh),x0=Math.max(0,cx-M),y0=Math.max(0,cy-M),w=Math.min(BW,cx+vw+M)-x0,h=Math.min(BH,cy+vh+M)-y0;
    CAM_WIDE={x:x0,y:y0,w,h,z:Cz};try{this.flatOn(x0,y0,w,h,Math.min(2,Cz*q,WORLD3D.fieldFlat/Math.max(w,h)));this.figures(Cz*q,cx,cy,Cz);
      veilOver(this,x0,y0,w,h,WORLD3D.veil.res,()=>fogDraw())}finally{CAM_WIDE=null}
    W.r.render(this.scene,this.cam);this.on=true;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();
    this.P=(X,Y)=>o.P(X/Cz+cx,Y/Cz+cy);return this.P}
  flatOn(x,y,w,h,r){const c=this.fcv,W=Math.max(1,Math.ceil(w*r)),H=Math.max(1,Math.ceil(h*r));if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.ftex.dispose()}
    const g=c.getContext('2d'),was=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,-x*r,-y*r);ctx=g;try{fieldFlat(false,'flat')}catch(e){console.warn('3D field: flat',e)}finally{ctx=was}
    this.ftex.needsUpdate=true;this.lay(this.flat,x,y,w,h)}
  // (each that stands drawn onto the tape about its foot and stood there; a leader's name plate put where drawBattle draws it (s
  //  device px a field px, the camera at cx, cy) for namePlates under lay)
  figures(s,cx,cy,Cz){const t=this.tape,k=t.k,was=ctx,K=WORLD3D.reach,NP=NAME_PLATE.q,N=NAME_PLATE,w=FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth,r=w&&cv.width?w/cv.width:1,q=bview().k;
    try{for(const o of battleEnts()){if(o.kind==='rock'&&o.r>0)continue;const n=NP.length;t.begin(o.x,o.y);ctx=t.ctx;try{drawFieldEnt(o)}catch(e){}finally{ctx=was}
      for(let i=n;i<NP.length;i++){const p=NP[i];p.x=q*Cz*(p.x/k-cx);p.y=q*Cz*(p.y/k-cy);p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      this.men.add({x:o.x,y:o.y,lift:0,box:b,ops:t.ops,sig:o.x+','+o.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was}
    this.men.end()}
  // (the field's ground under a point of the screen, field px: the camera's ray onto it)
  at(p){const T=THREE,V=bview(),r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/V.w-1,1-2*p.y/V.h),this.cam);const h=new T.Vector3();return r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),h)?{x:h.x,y:h.z/2}:null}
}
