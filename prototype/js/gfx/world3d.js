'use strict';
/* The world map in 3D (Ashmark.html?view=3d; the owner, 2026-12-13: "Now I want this to apply into the real game can you create just
   a small map with all features available?"; doc/WORLD_3D_DESIGN.md). The game runs as it always does; only its picture is made
   another way, in Three.js (vendor/three, loaded only for this view) on a canvas under the map's own:
   - the ground: the painter's chunks as they are painted (gfx/worldart.js), each a plane of its own;
   - what stands on it (trees, bushes, stones: each chunk's props), each its own picture on its foot, turned to the camera;
   - the holdings' buildings: their own models (gfx/structures.js lotModel), their faces laid in 3D (engine PX.faceTexel);
   - all the rest that the map draws (parties, armies, folk, beasts, sites, walls, flags, fights): each entry of the map's own list
     (render.js WorldFrame everyone, structures.js estateEnts) drawn once more onto a sheet (Tape, Sheet3D), and its picture stood
     on its foot; what lies flat (fields, tracks, the realms' tint) on one sheet over the ground (Flat3D).
   One unit a game px across; the map's y doubled into depth, as the game draws its ground at half its depth (engine/model.js
   MODEL_CAMERA): at the view's own pitch (30 degrees) and facing north a game px is a px of the screen both ways, so the 3D map
   lies just where the 2D one does, and the map's labels, ways and the minimap are drawn over it as ever (WorldFrame passes over,
   mini). Turned or tilted (the middle button dragged, or [ ] and ; '), the buildings show their sides */
const WORLD3D={
  // on with ?view=3d, and remembered, so the game opened from its icon (manifest start_url) draws in 3D too; ?view=2d forgets it.
  // asked: ?view=3d itself (it alone begins the small world)
  on:(()=>{if(typeof location==='undefined')return false;const q=location.search,k='ashmark.view3d';
    try{if(/[?&]view=2d\b/.test(q))localStorage.removeItem(k);else if(/[?&]view=3d\b/.test(q))localStorage.setItem(k,'1');return localStorage.getItem(k)==='1'}catch(e){return /[?&]view=3d\b/.test(q)}})(),
  asked:typeof location!=='undefined'&&/[?&]view=3d\b/.test(location.search),lib:'vendor/three/three.min.js',
  // the view: its pitch (rad) and how far it tilts, how far it turns (rad, each way), the step of a key; the margin round the 2D
  // window made too (px), so a view turned shows no edge
  pitch:Math.PI/6,tilt:[Math.PI/7,Math.PI/2.6],turn:.6,key:Math.PI/24,margin:192,
  // how the view opens (turned and tilted, so it reads as 3D at once: the owner, 2026-12-13, "I cant see 3d why?"); a view let go
  // this near north at its own pitch snaps there (the names come back); two fingers: twisted this far (rad) or slid this far (px)
  // before they turn or tilt, and the tilt a px
  start:{yaw:.35,pitch:.62},snap:.07,twist:.06,slide:10,tiltPx:.006,
  // fine px a game px of the sheets; the sheets' width; a picture's reach from its foot at most (px); how many buildings are laid a frame
  fine:2,sheet:2048,reach:360,lots:2,
  // the ground's heights: a vertex each step px of the painted land, laid as high as the painter drew it (drape)
  step:4,
  // the flat sheet: its kept part (the realms' tint, tracks, fields) made again when the view has moved this far (px) or this long
  // ago (ms); the ground's life over it (grass, glints, ripples) drawn again this often (ms: 20 a second; every frame cost 37 ms of a
  //  60 ms frame, 2026-12-13). The veil (fog and night): game px a px of its sheets
  flat:{move:24,ms:300,life:50},veil:{res:.5},
  // the light: sky and ground, the sun and its way; how dark night makes each; the windows' glow
  light:{sky:0xfff3dc,ground:0xa9b9dc,hemi:2.1,sun:0xffe7bd,sunI:1.7,way:[-260,380,300],dusk:[1.55,1.45],glow:1.4},
  // the small world with every feature on it (the smallest the game makes: worldsettings.js WORLD_LIMITS): begun at once with
  // ?view=3d (not with &menu). Seed show1 has cities, castles, forts, villages and hamlets; bridges and fords; hideouts, bandit and
  // goblin camps, ruins, caves, crypts, shrines and outposts (checked 2026-12-13)
  small:{preset:'custom',w:320,h:224,holdings:12,sites:'many',mountains:'rugged',rivers:'wet',seed:'show1'},bg:'soldier'};

// (the setting as the page found it: ?view=3d or ?view=2d written to its key after Settings read it, ui.js PREFS)
if(typeof PREFS!=='undefined'&&PREFS.view3d)PREFS.view3d.v=WORLD3D.on;
// (cos of the view's own pitch: a height h px on the 2D map stands h / C3 high in 3D, and a point (x, up, z) of the scene is drawn on
//  the 2D map at (x, z / 2 - up * C3))
const C3=Math.cos(WORLD3D.pitch);
/* (a sheet of the 2D map's px from (X, Y), w x h, laid on the land as the map draws it: each px at the ground row it shows (depAt: the
   chunk's rec.dep, WorldGround unproject) and as high above it as it is drawn, so the view facing north at its own pitch shows the
   sheet as painted; a cliff's face stands upright (one ground row, many px); a vertex each step px) */
function drape(X,Y,w,h,step,depAt){const nx=Math.ceil(w/step),ny=Math.ceil(h/step),n=(nx+1)*(ny+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),idx=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const sx=X+Math.min(w,i*step),sy=Y+Math.min(h,j*step),d=depAt(sx,sy),k=j*(nx+1)+i;pos[k*3]=sx;pos[k*3+1]=(d-sy)/C3;pos[k*3+2]=2*d;uv[k*2]=(sx-X)/w;uv[k*2+1]=1-(sy-Y)/h}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1;idx.push(a,c,a+1,a+1,c,c+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
// (the ground row a px of the 2D map shows: the painter's own, else the px's own row)
const depAt=(x,y)=>typeof WorldGround!=='undefined'?WorldGround.unproject(x,y).y:y;
// (how high a thing standing at map px (x, y) stands in 3D: its ground's lift, as liftDraw lifts it on the 2D map)
const up3=(x,y)=>(typeof liftAt==='function'?liftAt(x,y):0)/C3;
// (a module's instances left out of a frame when none is in the view: their bounds as placed (a piece unseen later shrinks inside them);
//  drawn always where the library cannot bound them)
function cullBy(I){if(typeof I.computeBoundingSphere==='function'){I.computeBoundingSphere();I.frustumCulled=true}else I.frustumCulled=false}
// (the veil laid on a colour as shown: times M ((grey - black) * 2) plus A (black); Veil3D)
const VEIL_GLSL='{vec3 va=texture2D(veilA,vVeil).rgb,vg=texture2D(veilG,vVeil).rgb;gl_FragColor.rgb=gl_FragColor.rgb*clamp((vg-va)*2.,0.,1.)+va;}';

/* A 2D context that keeps what is drawn on it instead of drawing it: each call with the transform it was made under, and the box
   it covers about the foot it was begun at; drawn again onto a sheet by play. A map entry's drawing (WORLD_ENT f) is made at the
   frame's camera onto ctx: begun with the entry's foot at its origin, its picture comes out about its foot. Asked its transform, it
   answers as the sheet will draw it (k fine px a game px), and takes one set whole the same way: a figure that picks its picture by
   how large it is drawn (render.js reduced, mapTxtPic) picks it for the sheet, not for a screen of 1 px a game px (the owner,
   2026-12-13, of the hero: "why hero figure is like that?": shrunk to half before it reached the sheet) */
class Tape{
  constructor(){
    this.k=WORLD3D.fine;this.sh=document.createElement('canvas').getContext('2d');this.ops=[];this.m=[1,0,0,1,0,0];this.stack=[];this.box=null;this.path=null;this.fns={};this.own={};
    // (a call put in a call's place (render.js reduced, depth.js dbImage): kept on the tape's own, never drawn onto a sheet)
    const T=this;this.ctx=new Proxy(this.sh,{get(s,k){if(k==='canvas')return cv;if(k in T.own)return T.own[k];const v=s[k];return typeof v==='function'?T.fn(k):v},
      set(s,k,v){if(typeof v==='function'){if(v===T.fns[k])delete T.own[k];else T.own[k]=v;return true}s[k]=v;T.ops.push(['=',k,v]);return true},
      deleteProperty(s,k){delete T.own[k];return true},getOwnPropertyDescriptor(s,k){return k in T.own?{value:T.own[k],writable:true,configurable:true,enumerable:true}:undefined}})}
  begin(x,y){this.ops=[];this.m=[1,0,0,1,-x,-y];this.ox=x;this.oy=y;this.stack.length=0;this.box=null;this.path=null;this.own={};this.sh.reset?.()}
  // (a point under the transform, into the box)
  pt(x,y,r=0){const [a,b,c,d,e,f]=this.m,X=a*x+c*y+e,Y=b*x+d*y+f,s=r*Math.hypot(a,b);this.grow(X-s,Y-s,X+s,Y+s)}
  grow(x0,y0,x1,y1){const B=this.box||(this.box=[x0,y0,x1,y1]);if(x0<B[0])B[0]=x0;if(y0<B[1])B[1]=y0;if(x1>B[2])B[2]=x1;if(y1>B[3])B[3]=y1}
  rectIn(x,y,w,h){this.pt(x,y);this.pt(x+w,y);this.pt(x,y+h);this.pt(x+w,y+h)}
  fn(k){return this.fns[k]||(this.fns[k]=(...a)=>this.call(k,a))}
  mul(a2,b2,c2,d2,e2,f2){const [a,b,c,d,e,f]=this.m;this.m=[a*a2+c*b2,b*a2+d*b2,a*c2+c*d2,b*c2+d*d2,a*e2+c*f2+e,b*e2+d*f2+f]}
  call(k,a){const s=this.sh;
    switch(k){
      case 'save':this.stack.push(this.m.slice());this.ops.push(['save']);return s.save();
      case 'restore':if(this.stack.length)this.m=this.stack.pop();this.ops.push(['restore']);return s.restore();
      case 'translate':return this.mul(1,0,0,1,a[0],a[1]);
      case 'scale':return this.mul(a[0],0,0,a[1],0,0);
      case 'rotate':{const c=Math.cos(a[0]),n=Math.sin(a[0]);return this.mul(c,n,-n,c,0,0)}
      case 'transform':return this.mul(...a);
      // (a transform asked for or set whole: the screen's, as the 2D map has it (its origin the view's corner, not the foot), in the
      //  sheet's fine px: so a mark anchored by it (individualhealth.js anchor) lies where the 2D map puts it)
      case 'setTransform':{const q=a.length===1?[a[0].a,a[0].b,a[0].c,a[0].d,a[0].e,a[0].f]:a,k=this.k;this.m=[q[0]/k,q[1]/k,q[2]/k,q[3]/k,q[4]/k-this.ox,q[5]/k-this.oy];return}
      case 'resetTransform':this.m=[1/this.k,0,0,1/this.k,-this.ox,-this.oy];return;
      case 'getTransform':{const [A,B,C,D,E,F]=this.m,k=this.k;return new DOMMatrix([A*k,B*k,C*k,D*k,(E+this.ox)*k,(F+this.oy)*k])}
      case 'drawImage':if(a.length>=9)this.rectIn(a[5],a[6],a[7],a[8]);else if(a.length>=5)this.rectIn(a[1],a[2],a[3],a[4]);else this.rectIn(a[1],a[2],a[0].width||0,a[0].height||0);break;
      case 'fillRect':case 'strokeRect':this.rectIn(a[0],a[1],a[2],a[3]);break;
      case 'fillText':case 'strokeText':{const w=s.measureText(a[0]).width,h=parseFloat(/(\d+(?:\.\d+)?)px/.exec(s.font)?.[1]||10);this.rectIn(a[1]-w,a[2]-h,w*2,h*2);break}
      case 'beginPath':this.path=null;break;
      case 'moveTo':case 'lineTo':this.pathPt(a[0],a[1]);break;
      case 'rect':case 'roundRect':this.pathPt(a[0],a[1]);this.pathPt(a[0]+a[2],a[1]+a[3]);break;
      case 'arc':this.pathPt(a[0],a[1],a[2]);break;
      case 'ellipse':this.pathPt(a[0],a[1],Math.max(a[2],a[3]));break;
      case 'quadraticCurveTo':this.pathPt(a[0],a[1]);this.pathPt(a[2],a[3]);break;
      case 'bezierCurveTo':this.pathPt(a[0],a[1]);this.pathPt(a[2],a[3]);this.pathPt(a[4],a[5]);break;
      case 'arcTo':this.pathPt(a[0],a[1]);this.pathPt(a[2],a[3]);break;
      case 'fill':case 'stroke':if(this.path)this.grow(...this.path);break;
      case 'clearRect':case 'clip':case 'closePath':case 'setLineDash':case 'putImageData':break;
      // (what only asks: answered by the shadow context, nothing kept)
      default:return s[k](...a)}
    this.ops.push([k,a,this.m.slice()]);return k==='setLineDash'?s.setLineDash(...a):undefined}
  pathPt(x,y,r=0){const [a,b,c,d,e,f]=this.m,X=a*x+c*y+e,Y=b*x+d*y+f,s=r*Math.hypot(a,b)+1,P=this.path||(this.path=[X-s,Y-s,X+s,Y+s]);if(X-s<P[0])P[0]=X-s;if(Y-s<P[1])P[1]=Y-s;if(X+s>P[2])P[2]=X+s;if(Y+s>P[3])P[3]=Y+s}
  // (the point a call is made at, in its own px: a picture's or a box's middle, a letter's anchor, a path's point; none for a fill)
  static anchor(n,a){switch(n){
    case 'fillText':case 'strokeText':case 'putImageData':return[a[1],a[2]];
    case 'drawImage':return a.length>=9?[a[5]+a[7]/2,a[6]+a[8]/2]:a.length>=5?[a[1]+a[3]/2,a[2]+a[4]/2]:[a[1]+(a[0].width||0)/2,a[2]+(a[0].height||0)/2];
    case 'fillRect':case 'strokeRect':case 'clearRect':case 'rect':case 'roundRect':return[a[0]+a[2]/2,a[1]+a[3]/2];
    case 'moveTo':case 'lineTo':case 'arc':case 'ellipse':case 'arcTo':return[a[0],a[1]];
    case 'quadraticCurveTo':return[a[2],a[3]];case 'bezierCurveTo':return[a[4],a[5]];default:return null}}
  // its calls drawn onto g, the foot at (fx, fy), k fine px a px
  static play(g,ops,fx,fy,k){for(const o of ops){const n=o[0];if(n==='=')g[o[1]]=o[2];else if(n==='save')g.save();else if(n==='restore')g.restore();
    else{const m=o[2];g.setTransform(k*m[0],k*m[1],k*m[2],k*m[3],k*m[4]+fx,k*m[5]+fy);g[n](...o[1])}}}
}

/* A sheet of pictures, each stood on its foot in the scene, turned to the camera (one mesh, its quads made again as the sheet is):
   the pictures of the map's entries this frame (add), packed in rows, the sheet uploaded only when what is on it has changed */
class Sheet3D{
  // (o: K, sheet px a unit (the map's fine); scene, U, light: the 3D scene it is in, its veil and its light (the map's))
  constructor(V,name,o={}){const T=THREE;this.V=V;this.name=name;this.K=o.K||WORLD3D.fine;this.cv=mkcv(WORLD3D.sheet,256);this.g=this.cv.getContext('2d');this.items=[];this.sig='';
    this.tex=V.tex(this.cv);this.mat=V.standMat(this.tex,o.U,o.light);this.geo=new T.BufferGeometry();this.mesh=new T.Mesh(this.geo,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=2;(o.scene||V.scene).add(this.mesh)}
  add(it){this.items.push(it)}
  // (packed into rows; the sheet made again and uploaded only when its pictures are not the last frame's)
  end(){const K=this.K,W=this.cv.width,its=this.items;this.items=[];let x=1,y=1,row=0;
    for(const it of its){const [x0,y0,x1,y1]=it.box,w=Math.ceil((x1-x0)*K)+2,h=Math.ceil((y1-y0)*K)+2;if(x+w>W){x=1;y+=row+1;row=0}if(w>W)continue;it.sx=x;it.sy=y;it.sw=w;it.sh=h;x+=w+1;row=Math.max(row,h)}
    const H=Math.min(4096,Math.max(64,1<<Math.ceil(Math.log2(y+row+2)))),sig=its.map(i=>i.sig).join('|');
    if(sig!==this.sig||H!==this.cv.height){this.sig=sig;if(this.cv.height!==H){this.cv.height=H;this.tex.dispose()}const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
      for(const it of its){if(it.sy==null||it.sy+it.sh>H)continue;g.save();g.beginPath();g.rect(it.sx,it.sy,it.sw,it.sh);g.clip();
        try{Tape.play(g,it.ops,it.sx+1-it.box[0]*K,it.sy+1-it.box[1]*K,K)}catch(e){}g.restore();g.imageSmoothingEnabled=false}
      this.tex.needsUpdate=true}
    this.quads(its,W,H)}
  quads(its,W,H){const T=THREE,K=this.K,n=its.length,pos=new Float32Array(n*12),uv=new Float32Array(n*8),an=new Float32Array(n*12),idx=new Uint32Array(n*6);let q=0;
    its.forEach((it,i)=>{if(it.sy==null||it.sy+it.sh>H)return;const [x0,y0,x1,y1]=it.box,u0=(it.sx+1)/W,u1=(it.sx+1+(x1-x0)*K)/W,v0=1-(it.sy+1)/H,v1=1-(it.sy+1+(y1-y0)*K)/H,b=i*.02,z=it.z;
      const C=[[x0,-y1,u0,v1],[x1,-y1,u1,v1],[x1,-y0,u1,v0],[x0,-y0,u0,v0]];
      C.forEach(([px,py,u,v],j)=>{pos.set([px,py,b],(q*4+j)*3);uv.set([u,v],(q*4+j)*2);an.set([it.x,it.lift||0,2*it.y],(q*4+j)*3)});idx.set([q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3],q*6);q++});
    const g=this.geo;g.setAttribute('position',new T.BufferAttribute(pos.subarray(0,q*12),3));g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,q*8),2));g.setAttribute('anchor',new T.BufferAttribute(an.subarray(0,q*12),3));g.setIndex(new T.BufferAttribute(idx.subarray(0,q*6),1))}
}

/* The ground: each painted chunk a plane, its picture as painted (the finer one when the painter has it), with what stands on it as
   one mesh of pictures turned to the camera; the painter's own plan of what to paint and when, kept by drawing its view (WorldArt
   draw) onto a sheet the size of a pixel */
class Ground3D{
  constructor(V){this.V=V;this.planes=new Map();this.dot=mkcv(1,1).getContext('2d')}
  sync(x0,y0,x1,y1){const V=this.V,T=THREE,A=WorldArt,cols=A.cols,c0=Math.max(0,Math.floor(x0/CHUNK)),c1=Math.min(cols-1,Math.floor(x1/CHUNK)),r0=Math.max(0,Math.floor(y0/CHUNK)),r1=Math.min(A.rows-1,Math.floor(y1/CHUNK)),want=new Set();
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const k=cy*cols+cx,rec=A.chunks.get(k);want.add(k);if(!rec)continue;const [X,Y,w,h]=A.rect(cx,cy),seen=typeof seenAny!=='function'||seenAny(X,Y,X+w,Y+h);
      let p=this.planes.get(k);if(p&&p.rec!==rec){this.drop(k);p=null}
      if(!p){const fine=rec.fcv&&rec.fr>1,src=fine?rec.fcv:rec.cv,c=src instanceof HTMLCanvasElement?src:mkcv(src.width,src.height);if(c!==src)c.getContext('2d').drawImage(src,0,0);
        const D=rec.dep,rw=rec.cv.width,dep=D?(sx,sy)=>{const x=Math.min(w-1,Math.max(0,sx-X)),y=Math.min(h-1,Math.max(0,sy-Y)),d=D[y*rw+x];return d<0?sy:d+(sy-Y-y)}:(sx,sy)=>sy;
        const tex=V.tex(c),mesh=new T.Mesh(drape(X,Y,w,h,WORLD3D.step,dep),V.veiled(new T.MeshLambertMaterial({map:tex})));mesh.receiveShadow=true;mesh.userData.ground=true;
        const props=this.props(rec,fine?rec.fr:1,X,Y,w,h);p={rec,mesh,tex,props};V.scene.add(mesh);if(props)V.scene.add(props);this.planes.set(k,p)}
      p.mesh.visible=seen;if(p.props)p.props.visible=seen}
    for(const k of [...this.planes.keys()])if(!want.has(k)&&this.planes.size>40)this.drop(k)}
  drop(k){const p=this.planes.get(k);if(!p)return;this.V.scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();p.tex.dispose();
    if(p.props){this.V.scene.remove(p.props);p.props.geometry.dispose();p.props.material.uniforms.map.value.dispose();p.props.material.dispose()}this.planes.delete(k)}
  // (the chunk's props: the trees, bushes, stones, flowers, reeds, logs not painted into it (bake), each its picture once on a sheet)
  props(rec,fr,X,Y,w,h){const T=THREE,L=(rec.props||[]).filter(o=>!o.bake&&o.s&&o.x>=X&&o.y>=Y&&o.x<X+w&&o.y<Y+h);if(!L.length)return null;
    const pics=new Map();let x=1,y=1,row=0;const S=1024;for(const o of L){if(pics.has(o.s))continue;const s=o.s;if(x+s.width+1>=S){x=1;y+=row+2;row=0}row=Math.max(row,s.height);pics.set(o.s,[x,y]);x+=s.width+2}
    const H=Math.min(4096,1<<Math.ceil(Math.log2(y+row+2))),c=mkcv(S,H),g=c.getContext('2d');for(const [s,[px,py]] of pics)g.drawImage(s,px,py);
    const k=1/fr,pos=[],uv=[],an=[],idx=[];
    for(const o of L){const s=o.s,[u,v]=pics.get(s),i=pos.length/3;
      for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){pos.push((s.width*a-o.ax)*k,(o.ay-s.height*b)*k,0);uv.push((u+s.width*a)/S,1-(v+s.height*b)/H);an.push(o.x,up3(o.x,o.y),2*o.y)}
      idx.push(i,i+1,i+2,i,i+2,i+3)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('anchor',new T.Float32BufferAttribute(an,3));geo.setIndex(idx);
    const m=new T.Mesh(geo,this.V.standMat(this.V.tex(c)));m.frustumCulled=false;m.renderOrder=1;return m}
}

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
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255;if(c[3]===254){Wd[o]=255;Wd[o+1]=180;Wd[o+2]=80;lit=true}Wd[o+3]=255}}
  const pos=[],uv=[],idx=[];
  for(const r of rects){const f=r.f,first=pos.length/3;
    f.P.forEach((P,i)=>{pos.push(...at(P,f));uv.push((r.ax+r.loc[i][0]-r.u0)/S,1-(r.ay+r.loc[i][1]-r.v0)/H);if(i>=2)idx.push(first,first+i-1,first+i)})}
  const sheet=mkcv(S,H);sheet.getContext('2d').putImageData(img,0,0);let wm=null;if(lit){wm=mkcv(S,H);wm.getContext('2d').putImageData(win,0,0)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  return{geo,sheet,wm}}

/* The holdings' walls, towers and gates: each piece of a ring that is a module's picture (gfx/scenedraw.js DefenceArt: its model kept
   on it, R) laid as that model's faces, coloured as its picture paints them where it shows them (its snow, its doors, its banners'
   cloth) and as the model's own texels where it hides them (its back, its north faces); one mesh a module, stood wherever the ring
   puts it (an instance each), as high as its piece's lift. The pieces with no model (a gate's dark, a flag, the moat's lap, a cut
   corner's strip) are stood as pictures, as before. A ring made again when its picture is (TownWall art) */
class Walls3D{
  constructor(V,U){this.V=V;this.U=U;this.rings=new Map();this.laid=new Set();this.mods=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set();this.laid.clear();let made=0;
    for(const t of TOWNS){const r=typeof TownWall!=='undefined'&&TownWall.of(t);if(!r||t.x<x0-500||t.x>x1+500||t.y<y0-500||t.y>y1+500)continue;seen.add(t);
      let A;try{A=TownWall.art(t,r)}catch(e){continue}let o=this.rings.get(t);if(o&&o.A!==A){this.drop(t);o=null}
      if(!o){if(made>=1)continue;made++;o=this.make(A);this.rings.set(t,o)}
      const on=q=>seenTile(q.tx,q.ty);for(const [g,list] of o.groups){const m=new THREE.Matrix4();list.forEach((q,i)=>{const s=on(q)?1:0;m.makeScale(s,s,s);m.setPosition(q.x-q.mod.dx/2,q.up/C3,2*(q.y-q.mod.dy/2));g.setMatrixAt(i,m);if(s)this.laid.add(q)});g.instanceMatrix.needsUpdate=true}}
    for(const t of [...this.rings.keys()])if(!seen.has(t))this.drop(t)}
  has(q){return this.laid.has(q)}
  drop(t){const o=this.rings.get(t);if(o)for(const g of o.groups.keys())this.V.scene.remove(g);this.rings.delete(t)}
  // (a ring's pieces with a model, a mesh a module, an instance a piece; peacetime's: none cut away for a fight)
  make(A){const by=new Map();for(const q of A)if(q.mod&&q.mod.R&&!q.room&&!q.crest){const k=q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const groups=new Map(),m=new THREE.Matrix4();for(const [R,list] of by){const M=this.mod(R);if(!M)continue;const g=new THREE.InstancedMesh(M.geo,M.mat,list.length);g.castShadow=g.receiveShadow=true;
      list.forEach((q,i)=>{m.makeTranslation(q.x-q.mod.dx/2,q.up/C3,2*(q.y-q.mod.dy/2));g.setMatrixAt(i,m)});cullBy(g);this.V.scene.add(g);groups.set(g,list)}
    return{A,groups}}
  // (a module's mesh: its faces, at a game px two of its picture's; its texels as painted where its picture shows that face)
  mod(R){let M=this.mods.get(R);if(M)return M;const I=R.I,N=R.N,F=I.F,D=R.D,ix=new Map(F.map((f,k)=>[f,k])),faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);if(!faces.length)return null;
    const col=(f,u,v)=>{const a=(u-(f.uo||0))/f.su,Q=[0,1,2].map(i=>f.O[i]+f.eu[i]*a+f.ev[i]*v),x=Math.floor(R.ox+Q[0]),y=Math.floor(R.oy+Q[1]-Q[2]);
      if(x>=0&&y>=0&&x<N&&y<N){const i=y*N+x;if(I.fi[i]===ix.get(f)&&D[i*4+3])return[D[i*4],D[i*4+1],D[i*4+2],255]}return PX.faceTexel({seed:7},f,u,v)};
    const {geo,sheet}=facesMesh(faces,col,([x,gs,zz],f)=>[x/2,(zz+(f.prio||0)*.002)/2/C3,gs]);
    M={geo,mat:this.V.veiled(new THREE.MeshLambertMaterial({map:this.V.tex(sheet),side:THREE.DoubleSide}),this.U)};this.mods.set(R,M);return M}
}

/* The holdings' buildings: each built lot its model's faces at the finer detail (lotModel), each face's own colours on a sheet of
   the lot's (PX.faceTexel), placed as the map places its picture (lotDrawBox, modelOffset) with its heights stood up by 1/cos of
   the pitch, so the view facing north at its own pitch shows the 2D picture; its windows lit at night. A few laid a frame */
class Lots3D{
  constructor(V){this.V=V;this.lots=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set();let made=0;
    for(const t of TOWNS){if(!t.lots||t.x<x0-400||t.x>x1+400||t.y<y0-400||t.y>y1+400)continue;
      for(const l of t.lots){const X=l.x*TILE,Y=l.y*TILE,N=l.n*TILE;if(X>x1||X+N<x0||Y>y1||Y+N<y0)continue;seen.add(l);
        const on=l.st!=='building'&&(inSight(X+N/2,Y+N/2)||seenTile(l.x,l.y)||seenTile(l.x+l.n-1,l.y+l.n-1)),key=l.st+':'+l.k+':'+l.n+':'+(l.yaw|0);let o=this.lots.get(l);
        if(o&&o.key!==key){this.drop(l);o=null}
        if(!o&&on&&made<WORLD3D.lots){made++;o=this.make(t,l,key);this.lots.set(l,o||{key,mesh:null})}
        if(o&&o.mesh)o.mesh.visible=on}}
    for(const l of [...this.lots.keys()])if(!seen.has(l)&&this.lots.size>160)this.drop(l)}
  // (is its building laid in 3D: its entry on the map's list then draws only what is not the building: World3D figures)
  has(l){const o=this.lots.get(l);return !!(o&&o.mesh&&o.mesh.visible)}
  drop(l){const o=this.lots.get(l);if(o&&o.mesh){this.V.scene.remove(o.mesh);o.mesh.geometry.dispose();o.mesh.material.map.dispose();o.mesh.material.emissiveMap?.dispose();o.mesh.material.dispose()}this.lots.delete(l)}
  make(t,l,key){const T=THREE,N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N);let m;try{m=lotModel(t,l,2)}catch(e){return null}
    const F=m&&m.px&&m.px.F,off=F&&modelOffset(m);if(!off)return null;const [ex,ey]=off,q=bn/m.cell,up=q/Math.cos(WORLD3D.pitch),faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
    const {geo,sheet,wm}=facesMesh(faces,(f,u,v)=>PX.faceTexel(m,f,u,v),([x,gs,zz],f)=>[bx+(x+ex)*q,(zz+(f.prio||0)*.002)*up,2*(by+(gs+ey)*q)]);
    const mat=this.V.veiled(new T.MeshLambertMaterial({map:this.V.tex(sheet),side:T.DoubleSide,emissiveMap:wm?this.V.tex(wm):null,emissive:wm?0xffe2b0:0,emissiveIntensity:0})),mesh=new T.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=0;this.V.scene.add(mesh);return{key,mesh}}
  night(a){for(const o of this.lots.values())if(o.mesh&&o.mesh.material.emissiveMap)o.mesh.material.emissiveIntensity=a*WORLD3D.light.glow}
  // (its ground's lift, as its entry on the map's list stands: World3D figures)
  lift(l,u){const o=this.lots.get(l);if(o&&o.mesh)o.mesh.position.y=u}
}

/* What lies flat on the ground, as the 2D map's passes flat and splashes draw it, on one sheet a little wider than the view, laid just
   over the ground: the realms' tint, the tracks, the estates' fields and yards (kept: made again as the view moves on, or after a
   while), and over them each frame the ground's life: the grass in the wind (terrainEnts), the water's glints and the fish
   (drawEnv 0), the ripples and the flyers' shadows (ambientFlat), at the scene's fine px */
class Flat3D{
  constructor(V){const T=THREE;this.V=V;this.kept=mkcv(64,64);this.cv=mkcv(64,64);this.tex=V.tex(this.cv);
    this.mesh=new T.Mesh(new T.BufferGeometry(),V.veiled(new T.MeshBasicMaterial({map:this.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})));
    this.mesh.frustumCulled=false;this.mesh.renderOrder=1;V.scene.add(this.mesh);this.at=null;this.c=null;this.t=0;this.lt=0}
  sync(F,M){const cam=F.cam,FL=WORLD3D.flat,now=performance.now(),w=VW+2*M,h=VH+2*M,r=typeof sceneRes==='function'?sceneRes():1,K=this.kept,was=ctx,vw=VW,vh=VH;
    const made=!this.at||Math.hypot(cam.x-this.at.x,cam.y-this.at.y)>=FL.move||now-this.t>=FL.ms||K.width!==w||K.height!==h;if(!made&&now-this.lt<FL.life)return;this.lt=now;
    if(made){this.at={x:cam.x,y:cam.y};this.t=now;this.c={x:cam.x-M,y:cam.y-M};
      if(K.width!==w||K.height!==h){K.width=w;K.height=h}const g=K.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
      ctx=g;VW=w;VH=h;try{drawLand(this.c,'tint');if(MapCam.shows('tracks'))drawTracks(this.c);drawEstates(this.c,F.V)}catch(e){}finally{ctx=was;VW=vw;VH=vh}
      // (laid on the land as the map draws it)
      this.mesh.geometry.dispose();this.mesh.geometry=drape(this.c.x,this.c.y,w,h,WORLD3D.step*2,depAt)}
    const c=this.c,W=w*r,H=h*r;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;this.tex.dispose()}
    const g=this.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(K,0,0,W,H);g.setTransform(r,0,0,r,0,0);
    ctx=g;VW=w;VH=h;const life=MapCam.shows('life');
    try{if(typeof viewSeen==='function')viewSeen(c);if(life&&!F.fight)drawSafe(drawEnv,c,F.V,0);drawSafe(terrainEnts,[],c);if(life)drawSafe(ambientFlat,c)}finally{ctx=was;VW=vw;VH=vh}
    this.tex.needsUpdate=true}
}

/* The veil: what the 2D map lays over everything it drew, the fog of war (fog.js drawWorldFog) and the night (WorldFrame night: the
   light map, the fires' glow), drawn twice on sheets over the view and round it, once on black and once on mid grey. Each is the
   scene times M plus A (darkening, covering and lighting all are), so black gives A and grey M/2 + A: every material in the scene
   then takes its colour times M plus A at the ground point under it (View3D veiled; a picture standing, at its foot) */
class Veil3D{
  constructor(V){this.V=V;this.a=mkcv(64,64);this.g=mkcv(64,64);this.ta=V.raw(this.a);this.tg=V.raw(this.g);V.veilU.veilA.value=this.ta;V.veilU.veilG.value=this.tg}
  sync(F,M){const r=WORLD3D.veil.res,w=VW+2*M,h=VH+2*M,W=Math.ceil(w*r),H=Math.ceil(h*r),c={x:F.cam.x-M,y:F.cam.y-M},was=ctx,vw=VW,vh=VH,LQ=LIGHTQ,a=typeof darkness==='function'?darkness():0;
    for(const [cv,t] of [[this.a,this.ta],[this.g,this.tg]])if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;t.dispose()}
    // (the lights queued as the entries drew, at the view's corner: moved to the sheet's)
    LIGHTQ=LQ.map(L=>Object.assign({},L,{x:L.x+M,y:L.y+M}));
    try{for(const [cv,base] of [[this.a,'#000'],[this.g,'#808080']]){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,0,0);
      ctx=g;VW=w;VH=h;if(!CHEAT.noFog)drawSafe(drawWorldFog,c,F.V);drawSafe(()=>WorldFrame.prototype.night.call({cam:c}))}}
    finally{ctx=was;VW=vw;VH=vh;LIGHTQ=LQ}
    this.ta.needsUpdate=this.tg.needsUpdate=true;this.V.veilU.veilR.value.set(c.x,c.y,w,h);return a}
}

/* The view: the renderer on its canvas under the map's (the map's own canvas kept over it, clear, for its labels and minimap), the
   camera on the map's middle (MapCam), the light of the hour */
class View3D{
  constructor(){const T=THREE,L=WORLD3D.light;
    this.cv=document.createElement('canvas');this.cv.id='world3d';this.cv.setAttribute('aria-hidden','true');cv.parentNode.insertBefore(this.cv,cv);
    Object.assign(this.cv.style,{position:'absolute',pointerEvents:'none',zIndex:'0',imageRendering:'pixelated'});if(!cv.style.position)cv.style.position='relative';cv.style.zIndex='1';
    this.r=new T.WebGLRenderer({canvas:this.cv,antialias:false,alpha:false,powerPreference:'high-performance'});this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFShadowMap;this.r.setPixelRatio(1);
    this.scene=new T.Scene();this.scene.background=new T.Color(0x1b2416);this.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
    this.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);this.sun=new T.DirectionalLight(L.sun,L.sunI);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.0004;this.sun.shadow.normalBias=.4;
    this.scene.add(this.hemi,this.sun,this.sun.target);this.yaw=WORLD3D.start.yaw;this.pitch=WORLD3D.start.pitch;this.light=new T.Color(1,1,1);this.mats=[];
    this.veilU={veilA:{value:null},veilG:{value:null},veilR:{value:new T.Vector4(0,0,1,1)}};this.P=null}
  tex(c){const t=new THREE.Texture(c);t.needsUpdate=true;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return t}
  // (a sheet read as it is, smooth: the veil's)
  raw(c){const t=new THREE.Texture(c);t.needsUpdate=true;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace;return t}
  // (a material under the veil: its colour, as it will be shown, times M plus A at the ground point under it (Veil3D))
  veiled(m,U=this.veilU){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
      s.vertexShader='uniform vec4 veilR;varying vec2 vVeil;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 vw3=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvw3=instanceMatrix*vw3;\n#endif\nvw3=modelMatrix*vw3;vVeil=(vec2(vw3.x,vw3.z*.5-vw3.y*'+C3.toFixed(6)+')-veilR.xy)/veilR.zw;');
      s.fragmentShader='uniform sampler2D veilA,veilG;varying vec2 vVeil;\n'+s.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n'+VEIL_GLSL)};
    m.customProgramCacheKey=()=>'veil';return m}
  // (pictures stood on their feet: each quad's corners about its anchor in the camera's own plane, so it stands as the 2D picture does,
  //  as deep as its foot; its own small step nearer (position z) for one drawn later on the same foot)
  standMat(tex,U=this.veilU,light=this.light){const m=new THREE.ShaderMaterial({uniforms:Object.assign({map:{value:tex},light:{value:light}},U),side:THREE.DoubleSide,
    vertexShader:'attribute vec3 anchor;uniform vec4 veilR;varying vec2 st,vVeil;void main(){vec4 p=modelViewMatrix*vec4(anchor,1.);p.xyz+=position;gl_Position=projectionMatrix*p;st=uv;vVeil=(vec2(anchor.x,anchor.z*.5-anchor.y*'+C3.toFixed(6)+')-veilR.xy)/veilR.zw;}',
    fragmentShader:'uniform sampler2D map,veilA,veilG;uniform vec3 light;varying vec2 st,vVeil;void main(){vec4 c=texture2D(map,st);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*light,1.);\n#include <colorspace_fragment>\n'+VEIL_GLSL+'}'});return m}
  // (the canvas laid where the map's is, at its pixels; the camera on the map's middle, a game px a px of the screen)
  place(){this.fit();const mid=MapCam.mid,o=this.aim(this.cam,mid.x,mid.y,depAt,1);this.P=o.P;this.sunAt(this.sun,o,1)}
  fit(){const s=this.cv.style,c=cv.style;if(this.cv.width!==cv.width||this.cv.height!==cv.height)this.r.setSize(cv.width,cv.height,false);
    if(s.width!==c.width||s.height!==c.height||s.transform!==c.transform){s.width=c.width;s.height=c.height;s.transform=c.transform;s.transformOrigin=c.transformOrigin}
    s.left=cv.offsetLeft+'px';s.top=cv.offsetTop+'px'}
  // (camera C turned about the point (x, y) of a picture drawn as the 2D does it, Z game px a unit (dep: the ground row a point of it
  //  shows): the 2D map's middle, as high as it is drawn; P: where a point of that picture is on the screen, game px from its corner)
  aim(C,x,y,dep,Z){const a=2000,cp=Math.cos(this.pitch),w=VW/2/Z,h=VH/2/Z;C.left=-w;C.right=w;C.top=h;C.bottom=-h;C.updateProjectionMatrix();
    const d=dep(x,y),fx=x,fy=(d-y)/C3,fz=2*d;C.position.set(fx+Math.sin(this.yaw)*cp*a,fy+Math.sin(this.pitch)*a,fz+Math.cos(this.yaw)*cp*a);C.lookAt(fx,fy,fz);
    C.updateMatrixWorld();const E=new THREE.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse).elements,hw=VW/2,hh=VH/2;
    return{fx,fy,fz,P:(x,y)=>{const d=dep(x,y),h=(d-y)/C3,z=2*d;return[hw*(E[0]*x+E[4]*h+E[8]*z+E[12]+1),hh*(1-(E[1]*x+E[5]*h+E[9]*z+E[13]))]}}}
  // (the sun over the point the camera turns about, its shadow over the view)
  sunAt(sun,o,Z){const W=WORLD3D.light.way;sun.position.set(o.fx+W[0],o.fy+W[1],o.fz+W[2]);sun.target.position.set(o.fx,o.fy,o.fz);
    const sc=sun.shadow.camera,r=Math.max(VW,VH)/Z*1.4;Object.assign(sc,{left:-r,right:r,top:r,bottom:-r,near:1,far:2000});sc.updateProjectionMatrix()}
  night(a){const L=WORLD3D.light;this.hemi.intensity=L.hemi-a*L.dusk[0];this.sun.intensity=L.sunI-a*L.dusk[1];this.hemi.color.setRGB(1-a*.72,.95-a*.55,.86-a*.1);this.light.setRGB(1-a*.66,1-a*.58,1-a*.3)}
  // (the map's point under a point of the screen (canvas game px): the camera's ray onto the ground)
  // (the point of the 2D map under a point of the screen (canvas game px): the camera's ray onto the land (its chunks), else onto level
  //  ground; given as the 2D map has it, lifted)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);
    const hit=r.intersectObjects(this.scene.children.filter(o=>o.userData.ground&&o.visible),false)[0],o=hit?hit.point:r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    return o?{x:o.x,y:o.z/2-o.y*C3}:{x:MapCam.mid.x,y:MapCam.mid.y}}
  render(){this.r.render(this.scene,this.cam)}
}

/* The walked town (scene/scene.js) in 3D, on the map's canvas at the map's turn: its painted ground (sceneCv) laid on its heights
   (MapLayout liftAt), its walls and towers the map's models (Walls3D's modules, at a scene px a picture px), the rest stood on its feet
   as drawScene draws it (sceneEnt): its buildings and props on a sheet kept while they do not change, its folk on another. A unit a
   scene px; no fog or veil (the town's night is drawn over it: drawScene) */
class Town3D{
  constructor(V){const T=THREE,L=WORLD3D.light,sc=this.scene=new T.Scene();this.V=V;sc.background=new T.Color(0x0b0d14);this.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
    this.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);this.sun=new T.DirectionalLight(L.sun,L.sunI);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.0004;this.sun.shadow.normalBias=.4;sc.add(this.hemi,this.sun,this.sun.target);
    const dot=c=>{const v=mkcv(1,1),g=v.getContext('2d');g.fillStyle=c;g.fillRect(0,0,1,1);return V.raw(v)};this.light=new T.Color(1,1,1);
    this.U={veilA:{value:dot('#000')},veilG:{value:dot('#fff')},veilR:{value:new T.Vector4(0,0,1,1)}};this.walls=new Walls3D(V,this.U);this.tape=new Tape();this.tape.k=1;
    const o={K:1,scene:sc,U:this.U,light:this.light};this.still=new Sheet3D(V,'tstill',o);this.movers=new Sheet3D(V,'tmovers',o);this.S=null;this.parts=[];this.modeled=new Set()}
  // (the town made: its ground, each point as high as its land and its picture where drawScene paints it (up by that lift); its pieces
  //  with a model, a mesh a module and an instance a piece, at a picture px a scene px (the map's half: a scale of two))
  make(S){const T=THREE,V=this.V;for(const m of this.parts){this.scene.remove(m);if(m.userData.own)m.geometry.dispose()}this.parts=[];this.modeled.clear();this.S=S;
    const c=this.cv=sceneCv(S),top=S.cvTop||0,W=S.W*TILE,H=S.H*TILE,st=2*WORLD3D.step,nx=Math.ceil(W/st),ny=Math.ceil(H/st),pos=new Float32Array((nx+1)*(ny+1)*3),uv=new Float32Array((nx+1)*(ny+1)*2),idx=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*st),y=Math.min(H,j*st),L=sceneLift(S,x,y),k=j*(nx+1)+i;pos.set([x,L/C3,2*y],k*3);uv.set([x/c.width,1-(y-L+top)/c.height],k*2)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(this.tex)this.tex.dispose();this.tex=V.tex(c);const ground=new T.Mesh(g,new T.MeshLambertMaterial({map:this.tex}));ground.receiveShadow=true;ground.userData={ground:true,own:true};this.ground=ground;this.parts.push(ground);
    const by=new Map();for(const q of S.props)if(q.mod&&q.mod.R&&!q.room&&q.part!=='crest'){const k=q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const m=new T.Matrix4();for(const [R,list] of by){const M=this.walls.mod(R);if(!M)continue;const I=new T.InstancedMesh(M.geo,M.mat,list.length);I.castShadow=I.receiveShadow=true;
      list.forEach((q,i)=>{m.makeScale(2,2,2);m.setPosition(q.px-q.mod.dx,Math.round(sceneLift(S,q.px+q.img.width/2,q.y))/C3,2*(q.py-q.mod.dy));I.setMatrixAt(i,m);this.modeled.add(q)});cullBy(I);this.parts.push(I)}
    for(const o of this.parts)this.scene.add(o)}
  // (a frame of the town: where a point of the screen as drawScene draws it is in 3D, for what it draws over it (World3D lay))
  frame(S,cam,race,now){if(S!==this.S||sceneCv(S)!==this.cv)this.make(S);const V=this.V,Z=SCENE_ZOOM,vw=VW/Z,vh=VH/Z;V.fit();
    const dep=(x,y)=>{let d=y;for(let k=0;k<4;k++)d=y+sceneLift(S,x,d);return d},o=V.aim(this.cam,cam.x+vw/2,cam.y+vh/2,dep,Z);V.sunAt(this.sun,o,Z);
    this.figures(S,race,now);V.r.render(this.scene,this.cam);ctx.clearRect(-2,-2,VW+4,VH+4);return(X,Y)=>o.P(X/Z+cam.x,Y/Z+cam.y)}
  // (each that stands drawn onto the tape about its foot, as high as drawScene draws it, and stood there)
  figures(S,race,now){const t=this.tape,was=ctx,K=WORLD3D.reach,T0=townBy(S.ref);DRESS.clim=dressClimAt(T0.x,T0.y);
    try{for(const o of sceneEnts(S,q=>!this.modeled.has(q))){const f=this.foot(S,o);t.begin(f.x,f.y-f.L);ctx=t.ctx;try{sceneEnt(S,o,race,now)}catch(e){}finally{ctx=was}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      (o.bld||o.prop?this.still:this.movers).add({x:f.x,y:f.y,lift:f.L/C3,box:b,ops:t.ops,sig:f.x+','+f.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was;DRESS.clim=null}
    this.still.end();this.movers.end()}
  // (where one stands and how high drawScene draws it, scene px)
  foot(S,o){const up=(x,y)=>Math.round(sceneLift(S,x,y));if(o.bld){const b=o.bld,x=b.px+b.pic.width/2;return{x,y:o.y,L:up(x,o.y)}}
    if(o.prop){const x=o.px+o.img.width/2;return{x,y:o.y,L:up(x,o.y)}}
    return{x:o.x,y:o.y,L:o.sentry?o.z+sceneLift(S,o.x,o.y):(o.z||0)+(o.on?0:sceneLift(S,o.x,o.y))}}
  // (the town's ground under a point of the screen, scene px)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);const h=this.ground&&r.intersectObject(this.ground,false)[0];return h?{x:h.point.x,y:h.point.z/2}:null}
}

/* The 3D view itself: off unless asked for; its library loaded once; then each frame, in the map's place (render.js frameDraw), the
   view made from the map as it is, under the veil; and on the map's own canvas, cleared, what the 2D map draws over its scene: the
   flyers, the marks on the men, the weather, the sky, the grid, the ways, names and marks (each call moved to where its point is in
   3D: over), and the minimap */
const World3D={
  state:WORLD3D.on?'wait':'off',V:null,tape:null,
  live(){return this.state==='ready'&&!MapCam.afar},
  // (Settings → Graphics → 3D view (ui.js PREFS view3d, the same stored key): on, made as at boot (the library loaded once); off, the
  //  2D map back at once)
  set(on){WORLD3D.on=on;const V=this.V;if(!on){if(this.state==='ready')this.state='idle';if(V)V.cv.style.display='none';return}
    if(this.state==='idle'){this.state='ready';V.cv.style.display=''}else if(this.state==='off'&&!V){this.state='wait';this.boot()}},
  boot(){if(this.state!=='wait')return;this.state='loading';const s=document.createElement('script');s.src=WORLD3D.lib;
    s.onload=()=>{try{this.make();this.state='ready'}catch(e){console.error('3D view',e);this.fail(e.message)}};s.onerror=()=>this.fail('its library did not load');document.head.appendChild(s);
    // (the small world begun at once with ?view=3d, unless the menu was asked for)
    if(WORLD3D.asked&&!/[?&]menu\b/.test(location.search)){const go=setInterval(()=>{if(typeof G==='undefined'||G.mode!=='title'||typeof begin!=='function')return;clearInterval(go);begin(WORLD3D.bg,Object.assign({},WORLD3D.small))},300)}
    if(!this.keyed){this.keyed=true;this.keys()}},
  // (it could not start (no WebGL, the library missing): the map drawn in 2D, and said so)
  fail(why){this.state='off';const say=()=>typeof toast==='function'&&toast('The 3D view could not start ('+why+'): the map is drawn in 2D.');if(typeof G!=='undefined'&&G.mode==='world')say();else setTimeout(say,8000)},
  // (once, the first frame on the map: how to turn it)
  hint(){if(this.hinted||typeof toast!=='function')return;this.hinted=true;const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    toast(touch?'3D view: twist two fingers to turn the map, slide two fingers up or down to tilt it. Turned back to north, the names show.':'3D view: [ and ] turn the map, ; and \' tilt it, Home faces north (the names show), or drag with the middle button.')},
  // (let go near north at its own pitch: exactly there)
  snap(){const V=this.V,W=WORLD3D;if(V&&Math.abs(V.yaw)<W.snap&&Math.abs(V.pitch-W.pitch)<W.snap){V.yaw=0;V.pitch=W.pitch}},
  make(){const V=this.V=new View3D();this.tape=new Tape();this.otape=new Tape();this.ground=new Ground3D(V);this.lots=new Lots3D(V);this.walls=new Walls3D(V,V.veilU);this.flat=new Flat3D(V);this.veil=new Veil3D(V);
    this.still=new Sheet3D(V,'still');this.movers=new Sheet3D(V,'movers')},
  // (turned with [ and ], tilted with ; and '; the middle button dragged turns and tilts; Home faces north again)
  keys(){addEventListener('keydown',e=>{if(!this.live()||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;const V=this.V,W=WORLD3D;
      if(e.key==='['||e.key===']')V.yaw=clamp(V.yaw+(e.key===']'?W.key:-W.key),-W.turn,W.turn);else if(e.key===';'||e.key==="'")V.pitch=clamp(V.pitch+(e.key===';'?-W.key:W.key),W.tilt[0],W.tilt[1]);else if(e.key==='Home'){V.yaw=0;V.pitch=W.pitch}else return;this.snap();e.preventDefault()});
    let drag=null;addEventListener('pointerdown',e=>{if(e.button===1&&this.live()){drag={x:e.clientX,y:e.clientY,yaw:this.V.yaw,pitch:this.V.pitch};e.preventDefault()}},true);
    addEventListener('pointermove',e=>{if(!drag)return;const W=WORLD3D;this.V.yaw=clamp(drag.yaw-(e.clientX-drag.x)*.006,-W.turn,W.turn);this.V.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,W.tilt[0],W.tilt[1])});
    addEventListener('pointerup',()=>{if(drag){drag=null;this.snap()}});
    // (two fingers on a phone: twisted, they turn the map; slid up or down together, they tilt it; the pinch still zooms)
    let two=null;const pts=e=>[e.touches[0],e.touches[1]],ang=p=>Math.atan2(p[1].clientY-p[0].clientY,p[1].clientX-p[0].clientX),mid=p=>(p[0].clientY+p[1].clientY)/2,o={passive:true,capture:true};
    addEventListener('touchstart',e=>{if(e.touches.length===2&&this.live()){const p=pts(e);two={a:ang(p),m:mid(p),yaw:this.V.yaw,pitch:this.V.pitch}}else if(e.touches.length>2)two=null},o);
    addEventListener('touchmove',e=>{if(!two||e.touches.length!==2)return;const W=WORLD3D,p=pts(e),past=(v,k)=>Math.sign(v)*Math.max(0,Math.abs(v)-k);let d=ang(p)-two.a;d=Math.atan2(Math.sin(d),Math.cos(d));
      this.V.yaw=clamp(two.yaw-past(d,W.twist),-W.turn,W.turn);this.V.pitch=clamp(two.pitch+past(mid(p)-two.m,W.slide)*W.tiltPx,W.tilt[0],W.tilt[1])},o);
    addEventListener('touchend',e=>{if(two&&e.touches.length<2){two=null;this.snap()}},o)},
  at(p){return this.V.at(p)},
  // (the walked town in 3D (Town3D): false when not; else where a point of the screen as drawScene draws it is now. tap: the town's
  //  ground under a tap (scene px), or null)
  town(S,cam,race,now){if(!this.live()||this.townOff)return false;try{return(this.T3||(this.T3=new Town3D(this.V))).frame(S,cam,race,now)}catch(e){console.warn('3D view: town',e);this.townOff=true;return false}},
  tap(sx,sy){return this.live()&&this.T3&&G.scene&&this.T3.S===G.scene?this.T3.at({x:sx,y:sy}):null},
  // (north at the view's own pitch: the 2D map's labels and marks lie where the 3D map's things are)
  square(){return Math.abs(this.V.yaw)<.01&&Math.abs(this.V.pitch-WORLD3D.pitch)<.01},
  frame(){if(this.state==='wait')this.boot();if(!this.live())return false;this.hint();
    const V=this.V,F=new WorldFrame(),cam=F.cam,M=WORLD3D.margin,x0=cam.x-M,y0=cam.y-M,x1=cam.x+VW+M,y1=cam.y+VH+M;V.place();
    // the painter kept at its work on the view and round it (WorldArt draw onto a pixel), then the ground, the buildings
    {const vw=VW,vh=VH;VW+=2*M;VH+=2*M;try{WorldArt.draw(this.ground.dot,{x:x0,y:y0})}catch(e){}finally{VW=vw;VH=vh}}
    this.ground.sync(x0,y0,x1,y1);this.lots.sync(x0,y0,x1,y1);this.walls.sync(x0,y0,x1,y1);
    // everyone (their lights and names queued as they draw), what lies flat and lives on the ground, then the fog and the night over it
    this.figures(F);this.flat.sync(F,M);const a=this.veil.sync(F,M);V.night(0);this.lots.night(a);V.render();
    // the map's own canvas: clear, then what the 2D map draws over its scene, each call where its point is in 3D, then its minimap
    ctx.clearRect(-2,-2,VW+4,VH+4);F.nPlace=this.nPlace;
    this.over(F,()=>{F.flyers();if(!B?.world)F.squares();F.weather()});
    if(!B?.world)drawSafe(()=>WeatherArt.drawMap());
    this.over(F,()=>{if(GRID.on||G.place)F.grid();F.pass('over')});
    F.pass('mini');return true},
  // (fn's drawing over the map recorded in the screen's game px (as the 2D map draws it, shifted by the camera's fraction), then drawn
  //  onto the map's canvas, each call moved by as far as its point has moved from the 2D map to the 3D view (View3D P): a picture or
  //  a name upright at its place, a line point by point; a fill as far as the point before it. Facing north at the view's pitch,
  //  nothing moves)
  over(F,fn){const t=this.otape,g=ctx,B0=g.getTransform();t.k=B0.a||1;t.begin(0,0);
    ctx=t.ctx;try{ctx.save();ctx.translate(-F.fx,-F.fy);fn();ctx.restore()}catch(e){console.warn('3D view: over',e)}finally{ctx=g}
    this.play(t,B0)},
  // (a fight on the map: what drawBattle draws over the field recorded as it draws it (its men stand in the figures: render.js
  //  fightEnts), then put down as the passes over the map are (P: where a point of the screen as drawn is in 3D; the map's, else the
  //  walked town's: drawScene); lay gives the canvas it took, unlay puts it back
  lay(P){const g=ctx,t=this.ftape||(this.ftape=new Tape()),B0=g.getTransform();t.k=B0.a||1;t.begin(0,0);this.B0=B0;this.layP=typeof P==='function'?P:null;ctx=t.ctx;return g},
  unlay(g){ctx=g;this.play(this.ftape,this.B0,this.layP)},
  // (a tape put down on the canvas, each call moved by as far as its point has moved (P, screen game px both: the map's by default))
  play(t,B0,P){const g=ctx,s=B0.a||1,cx=G.cam.x,cy=G.cam.y,V=this.V;P=P||((X,Y)=>V.P(X+cx,Y+cy));
    let dx=0,dy=0,depth=0;g.save();
    try{for(const o of t.ops){const n=o[0];if(n==='='){try{g[o[1]]=o[2]}catch(e){}continue}if(n==='save'){g.save();depth++;continue}if(n==='restore'){if(depth>0){g.restore();depth--}continue}
      const m=o[2],p=Tape.anchor(n,o[1]);if(p){const X=m[0]*p[0]+m[2]*p[1]+m[4],Y=m[1]*p[0]+m[3]*p[1]+m[5],q=P(X,Y);dx=q[0]-X;dy=q[1]-Y}
      let e=s*(m[4]+dx)+B0.e,f=s*(m[5]+dy)+B0.f;if(Math.abs(s*m[0]-1)<1e-6&&!m[1]&&!m[2]){e=Math.round(e);f=Math.round(f)}
      g.setTransform(s*m[0],s*m[1],s*m[2],s*m[3],e,f);try{g[n](...o[1])}catch(x){}}}
    finally{while(depth-->0)g.restore();g.restore()}},
  // (the map's entries, drawn onto the tape each about its foot and stood there: those that stand on one sheet (kept while they do
  //  not change), those that move on another; a building laid in 3D draws only its flag, its fire and its lights. Their names, bars,
  //  tags and lights queued as in the 2D map (txt: TXTQ, the places' first), for the passes over the map and the veil)
  figures(F){const {ents,cam}=F,t=this.tape,K=WORLD3D.reach,was=ctx,lot=drawLot,rot=drawRotors,dp=depthPic;
    TXTQ=[];TXTQ.ctx=F.scr;TXTQ.lo=t.ctx;LIGHTQ=[];BANNERQ=[];PLAQUEQ=[];WDEPTH.pics.length=0;PEN_ENTS.length=0;
    WorldFlags.begin(cam);EnemyDifficulty.anchors.clear();IndividualHealth.anchors.clear();
    try{F.everyone();estateEnts(ents,cam,F.V);bridgeEnts(ents,cam);for(const e of PEN_ENTS)ents.push(e);PEN_ENTS.length=0;
      if(B?.world)this.fight(ents,cam)}catch(e){console.warn('3D view: entries',e)}
    const list=ents.filter(e=>e.x!=null&&(e.st||e.own||e.top||inSight(e.x,e.y))).sort((a,b)=>a.y-b.y),NP=NAME_PLATE.q;let n=0;
    // (each as high as its ground lifts it (liftDraw's lift): its picture stood there, its names and lights queued up by it)
    const one=e=>{if(e.wp&&this.walls.has(e.wp))return;const sx=e.x-cam.x,sy=e.y-cam.y,lx=e.lx??e.x,ly=e.ly??e.y,L=(e.lift??(e.wall&&typeof TownWall!=='undefined'?TownWall.liftOn(lx,ly):liftAt(lx,ly)))||0,Ld=e.fight?0:L;t.begin(sx,sy-L+Ld);const laid=e.lot&&this.lots.has(e.lot);
      if(laid){drawLot=()=>{};drawRotors=()=>{};depthPic=()=>{};this.lots.lift(e.lot,L/C3)}
      const lw=LIFT_NOW,nl=LIGHTQ.length,nb=BANNERQ.length,nq=NP.length;LIFT_NOW=Ld;
      ctx=t.ctx;try{e.f()}catch(x){}finally{ctx=was;LIFT_NOW=lw;if(laid){drawLot=lot;drawRotors=rot;depthPic=dp}}
      if(NP.length>nq)this.plates(NP,nq,F);if(Ld){for(let i=nl;i<LIGHTQ.length;i++)LIGHTQ[i].y-=Ld;for(let i=nb;i<BANNERQ.length;i++)BANNERQ[i].lift=Ld}
      const b=t.box;if(!b||!t.ops.length)return;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])return;
      const it={x:e.x,y:e.y,lift:L/C3,box:b,ops:t.ops,sig:e.x+','+e.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')};(e.st?this.still:this.movers).add(it);n++};
    try{for(const e of list)if(e.st)one(e);this.nPlace=TXTQ.length;for(const e of list)if(!e.st)one(e)}
    finally{ctx=was;drawLot=lot;drawRotors=rot;depthPic=dp;WorldFlags.collect=false}
    this.still.end();this.movers.end();this.count=n},
  // (a fight on the map's men, mounts, obstacles and fallen, among the map's own: each drawn under the field's transform in the
  //  sheet's px (as drawBattle draws it), already up by its ground (fight: stood at its foot, not lifted again))
  // (a leader's name plate queued in the sheet's px (sprites.js namePlate) put in the screen's, as the fight draws them: render.js
  //  namePlates, under unlay)
  plates(Q,i,F){const N=NAME_PLATE,s=ctx.getTransform().a||1,k=this.tape.k,w=FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth,r=w&&cv.width?w/cv.width:1;
    for(;i<Q.length;i++){const p=Q[i];p.x=(p.x/k-F.fx)*s;p.y=(p.y/k-F.fy)*s;p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}},
  fight(ents,cam){const w=B.world,k=this.tape.k,z=1/w.scale,T=new DOMMatrix([z*k,0,0,z*k,(w.x0-cam.x)*k,(w.y0-cam.y)*k]);
    for(const e of fightEnts(T))ents.push({x:e.wx,y:e.y,lift:e.up,own:true,fight:true,f:e.f})}
};
// (booted with the page: the library loading while the world is made)
if(WORLD3D.on)addEventListener('load',()=>World3D.boot());
