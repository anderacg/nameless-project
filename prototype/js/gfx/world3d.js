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
  // window kept made (px: the painter's chunks, the ground's, the buildings and walls, made ahead of the view as it moves)
  pitch:Math.PI/6,tilt:[Math.PI/7,Math.PI/2.6],turn:.6,key:Math.PI/24,margin:192,
  // what is drawn again and again only as far as the camera sees it (View3D seen; the owner, 2026-12-14: "Can you check drawing
  // distance to optimize the game?"): the flat sheet, the veil, the ground's rows. Seen: the ground under the screen's corners, and
  // south of it as far as a thing flat px tall (the flat sheet's grass, crops and trees, ground lifted that high) or reach/fine px
  // (anyone standing; the veil and the ground's rows) can show, grown by pad px (at least flat.move) and snapped to snap px.
  // Measured at a phone's size zoomed in (2026-12-14): the old margin made 595 x 482 px for a view that saw 7 to 14% of it
  seen:{pad:32,snap:32,flat:96},
  // how the view opens (turned and tilted, so it reads as 3D at once: the owner, 2026-12-13, "I cant see 3d why?"); a view let go
  // this near north at its own pitch snaps there (the names come back); two fingers: twisted this far (rad) or slid this far (px)
  // before they turn or tilt, and the tilt a px
  start:{yaw:.35,pitch:.62},snap:.07,twist:.06,slide:10,tiltPx:.006,
  // fine px a game px of the sheets; the sheets' width; a picture's reach from its foot at most (px); how many buildings are laid a frame
  fine:2,sheet:2048,reach:360,lots:2,
  // the ground's heights: a vertex each step px of the land, as high as its lift (relief)
  step:4,
  // the land as it stands (the owner, 2026-12-14, of hills and mountains: "Go with 1", real ground from the heights): a px of the
  // painted picture laid where its ground is when that ground shows in it (its lift within tol px of the picture's there), else the
  // nearest that shows (behind a ridge); shade: how much of a slope's own lean the sun reads (1 all of it, 0 none: the picture is shaded);
  // that hidden land in rock from the normal's up rock[0] (all rock) to rock[1] (none), rockDark times its grey, in ledges ledge[0] px
  // along by ledge[1] px high, each ledge's foot and joints crack times darker, and patches patch px across, each lighter or darker by
  // up to vary (HIDDEN_GLSL)
  relief:{tol:5,shade:.6,rock:[.55,.92],ledge:[7,3],patch:3,rockDark:.85,vary:.16,crack:.72},
  // your band and your companions' (their entries' own, marchdraw.js; a fight's are not) where the land hides them (the owner, 2026-12-14, "check pathfindings and camera on those hills and mountains": turned
  // south, a cliff hid you): drawn over it in tint at alpha a, only where more than near px of land stand before them (Sheet3D xray)
  xray:{tint:[.98,.86,.52],a:.7,near:10},
  // the flat sheet: its kept part (the realms' tint, tracks, fields) made again when the view has moved this far (px) or this long
  // ago (ms); the ground's life over it (grass, glints, ripples) drawn again as often as the pace says (pace life: 20 a second; every
  //  frame cost 37 ms of a 60 ms frame, 2026-12-13). The veil (fog and night): game px a px of its sheets
  flat:{move:24,ms:300,live:{pad:8,most:.6}},veil:{res:.5},townVeil:.5,
  // what is drawn by your sight (the owner, 2026-12-14: "Can you optimize the render object on the screen? Like fading the draw objects
  // based on visions etc."): a picture standing on land you never saw fades out as the fog's dark over it (fog.js, as the veil lays
  // it) goes from known[0] to known[1], dithered, and is not drawn at all past it (Known3D); the flat sheet's life uploaded only where
  // your sight is, pad game px round it, unless that is over most of the sheet (Flat3D part)
  known:[.3,.8],
  // what stands in the fields and by the houses (Stand3D): its sheet's size (px), its stretches of a row and its bands (fine px)
  stand:{atlas:1024,cut:8},
  // a fight on a field of its own: its ground's sheet at most this many px across, what lies flat at most this many, drawn this share
  // of the view farther round it
  fieldTex:4096,fieldFlat:1600,fieldWide:.6,caveStep:4,
  // its pace (Pace3D; no phone to measure on, 2026-12-14): the time between frames smoothed; over budget (ms) for hold (ms), a step
  // down the ladder, never up again while the page is open: the ground's life drawn less often (life, ms), the scene drawn at fewer
  // px (scale of the canvas's), then no shadows; none counted in its first grace ms (the land still being painted)
  pace:{budget:42,hold:2500,grace:6000,base:{life:50,scale:1,shadows:true},steps:[{life:120},{scale:.75},{scale:.5,shadows:false}]},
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
/* (the land from (X, Y), w x h, as it stands: a vertex each step px at its own ground, as high as its lift (ht: game px, liftAt),
   stood up by 1 / C3; the sun reads a slope's lean by WORLD3D.relief.shade) */
function relief(X,Y,w,h,step,ht){const nx=Math.ceil(w/step),ny=Math.ceil(h/step),n=(nx+1)*(ny+1),pos=new Float32Array(n*3),uv=new Float32Array(n*2),idx=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=X+Math.min(w,i*step),y=Y+Math.min(h,j*step),k=j*(nx+1)+i;pos[k*3]=x;pos[k*3+1]=ht(x,y)/C3;pos[k*3+2]=2*y;uv[k*2]=(x-X)/w;uv[k*2+1]=1-(y-Y)/h}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1;idx.push(a,c,a+1,a+1,c,c+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const N=g.attributes.normal.array,k=WORLD3D.relief.shade;for(let q=0;q<N.length;q+=3){const a=N[q]*k,b=N[q+1]*k+1-k,c=N[q+2]*k,l=Math.hypot(a,b,c)||1;N[q]=a/l;N[q+1]=b/l;N[q+2]=c/l}
  g.userData.rows={X,Y,w,step,nx,ny};return g}
// (a ground drawn only for its rows from b.y to b.y + b.h and only if it meets b's columns: its rows' triangles run one after another)
function drapeRows(g,b){const R=g.userData.rows,on=b.x<R.X+R.w&&b.x+b.w>R.X,j0=Math.max(0,Math.floor((b.y-R.Y)/R.step)),j1=Math.min(R.ny,Math.ceil((b.y+b.h-R.Y)/R.step));
  if(!on||j1<=j0)g.setDrawRange(0,0);else g.setDrawRange(j0*R.nx*6,(j1-j0)*R.nx*6)}
// (the ground row a px of the 2D map shows: the painter's own, else the px's own row)
const depAt=(x,y)=>typeof WorldGround!=='undefined'?WorldGround.unproject(x,y).y:y;
// (how high a thing standing at map px (x, y) stands in 3D: its ground's lift, as liftDraw lifts it on the 2D map)
const up3=(x,y)=>(typeof liftAt==='function'?liftAt(x,y):0)/C3;
// (a module's instances left out of a frame when none is in the view: their bounds as placed (a piece unseen later shrinks inside them);
//  drawn always where the library cannot bound them)
function cullBy(I){if(typeof I.computeBoundingSphere==='function'){I.computeBoundingSphere();I.frustumCulled=true}else I.frustumCulled=false}
/* (land the picture hides (behind a ridge, a cliff's far face): the nearest shown land's colour, in rock where it is steep (WORLD3D.
   relief.rock: its steepness from, to; vUp: its normal's up), in ledges by its height and patches along it so a face is not one smear;
   the owner, 2026-12-14, "Ok" to "giving those hidden slopes their own simple rock-and-snow shading") */
const HIDDEN_GLSL=(()=>{const R=WORLD3D.relief,f=v=>v.toFixed(3);return 'float hn(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
  'vec3 hidden(vec3 c){float st=1.-smoothstep('+f(R.rock[0])+','+f(R.rock[1])+',vUp),a=hn(floor(vec2((vG.x+vG.y)/'+f(R.ledge[0])+',vG.z/'+f(R.ledge[1])+'))),b=hn(floor(vG.xy/'+f(R.patch)+'));'+
  'float e=fract(vG.z/'+f(R.ledge[1])+'),j=fract((vG.x+vG.y)/'+f(R.ledge[0])+'+a*.5),k=mix(1.,(e<.3?'+f(R.crack)+':1.)*(j<.12?'+f((1+R.crack)/2)+':1.),st);'+
  'vec3 g=vec3(dot(c,vec3(.3,.59,.11)))*vec3(.84,.82,.8);return mix(c,g*'+f(R.rockDark)+',st)*k*('+f(1-R.vary)+'+'+f(2*R.vary)+'*mix(b,a,st));}'})();
// (the veil laid on a colour as shown: times M ((grey - black) * 2) plus A (black); Veil3D)
// (a 4 x 4 ordered dither: each px of a block its own step, 1/32 to 31/32)
const DITHER_GLSL='float b2(vec2 v){return mod(2.*v.x+3.*v.y,4.);}float dith(vec2 p){p=floor(p);return(4.*b2(mod(p,2.))+b2(mod(floor(p*.5),2.))+.5)/16.;}';
const VEIL_GLSL='{vec3 va=texture2D(veilA,vVeil).rgb,vg=texture2D(veilG,vVeil).rgb;gl_FragColor.rgb=gl_FragColor.rgb*clamp((vg-va)*2.,0.,1.)+va;}';

/* A 2D context that keeps what is drawn on it instead of drawing it: each call with the transform it was made under, and the box
   it covers about the foot it was begun at; drawn again onto a sheet by play. A map entry's drawing (WORLD_ENT f) is made at the
   frame's camera onto ctx: begun with the entry's foot at its origin, its picture comes out about its foot. Asked its transform, it
   answers as the sheet will draw it (k fine px a game px), and takes one set whole the same way: a figure that picks its picture by
   how large it is drawn (render.js reduced, mapTxtPic) picks it for the sheet, not for a screen of 1 px a game px (the owner,
   2026-12-13, of the hero: "why hero figure is like that?": shrunk to half before it reached the sheet) */
// (how far above its foot what is drawn now stands, the screen's px as the 2D view has it: a banner, a bar, a badge over a man. Kept
//  on each call the tape records, so in the 3D view it stands that far over where its foot is (World3D play), not on the ground
//  that far north. layUp(u, fn): fn drawn so, its calls one mark: moved together by its first point's move, so it faces the screen
//  as the HUD does, never turned or tilted with the ground (the owner, 2026-12-14: "make them face to camera the same as hud");
//  u in the units it is drawn in (a man's ring or a missile in the field's, a badge in the screen's): kept in the tape's)
let LAY_UP=null;
function layUp(u,fn){const was=LAY_UP,T=ctx.__tape;LAY_UP={u:T?u*T.m[3]:u,d:null};try{fn()}finally{LAY_UP=was}}
// (what fn draws left where it is on the screen, over whatever 3D lies under it: what falls all over the view (snow, fireflies))
function layStill(fn){const was=LAY_UP;LAY_UP={still:true};try{fn()}finally{LAY_UP=was}}
class Tape{
  constructor(){
    this.k=WORLD3D.fine;this.sh=document.createElement('canvas').getContext('2d');this.ops=[];this.m=[1,0,0,1,0,0];this.stack=[];this.box=null;this.path=null;this.fns={};this.own={};
    // (a call put in a call's place (render.js reduced, depth.js dbImage): kept on the tape's own, never drawn onto a sheet)
    const T=this;this.ctx=new Proxy(this.sh,{get(s,k){if(k==='canvas')return cv;if(k==='__tape')return T;if(k in T.own)return T.own[k];const v=s[k];return typeof v==='function'?T.fn(k):v},
      set(s,k,v){if(typeof v==='function'){if(v===T.fns[k])delete T.own[k];else T.own[k]=v;return true}s[k]=v;T.ops.push(['=',k,v]);return true},
      deleteProperty(s,k){delete T.own[k];return true},getOwnPropertyDescriptor(s,k){return k in T.own?{value:T.own[k],writable:true,configurable:true,enumerable:true}:undefined}})}
  begin(x,y){this.ops=[];this.fade=1;this.m=[1,0,0,1,-x,-y];this.ox=x;this.oy=y;this.stack.length=0;this.box=null;this.path=null;this.own={};this.sh.reset?.()}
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
    const o=[k,a,this.m.slice()];if(LAY_UP)o.push(LAY_UP);this.ops.push(o);return k==='setLineDash'?s.setLineDash(...a):undefined}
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
    this.tex=V.tex(this.cv);this.mat=V.standMat(this.tex,o.U,o.light,true);this.geo=new T.BufferGeometry();this.mesh=new T.Mesh(this.geo,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=2;(o.scene||V.scene).add(this.mesh);
    // (xray: its own (it.own) drawn again where something stands before them, after all else (WORLD3D.xray))
    if(o.xray){this.xgeo=new T.BufferGeometry();this.xmesh=new T.Mesh(this.xgeo,V.standMat(this.tex,o.U,o.light,true,true));this.xmesh.frustumCulled=false;this.xmesh.renderOrder=3;(o.scene||V.scene).add(this.xmesh)}}
  add(it){this.items.push(it)}
  // (packed into rows; the sheet made again and uploaded only when its pictures are not the last frame's)
  end(){const K=this.K,W=this.cv.width,its=this.items;this.items=[];let x=1,y=1,row=0;
    for(const it of its){const [x0,y0,x1,y1]=it.box,w=Math.ceil((x1-x0)*K)+2,h=Math.ceil((y1-y0)*K)+2;if(x+w>W){x=1;y+=row+1;row=0}if(w>W)continue;it.sx=x;it.sy=y;it.sw=w;it.sh=h;x+=w+1;row=Math.max(row,h)}
    const H=Math.min(4096,Math.max(64,1<<Math.ceil(Math.log2(y+row+2)))),sig=its.map(i=>i.sig).join('|');
    if(sig!==this.sig||H!==this.cv.height){this.sig=sig;if(this.cv.height!==H){this.cv.height=H;this.tex.dispose()}const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
      for(const it of its){if(it.sy==null||it.sy+it.sh>H)continue;g.save();g.beginPath();g.rect(it.sx,it.sy,it.sw,it.sh);g.clip();
        try{Tape.play(g,it.ops,it.sx+1-it.box[0]*K,it.sy+1-it.box[1]*K,K)}catch(e){}g.restore();g.imageSmoothingEnabled=false}
      this.tex.needsUpdate=true}
    this.quads(its,W,H,this.geo);if(this.xmesh)this.quads(its.filter(i=>i.own),W,H,this.xgeo)}
  // (each its quad, anchor and fade: how much of it is drawn (Tape fade: SeenFade's, in its sight's fade), dithered (View3D standMat))
  quads(its,W,H,g){const T=THREE,K=this.K,n=its.length,pos=new Float32Array(n*12),uv=new Float32Array(n*8),an=new Float32Array(n*12),fa=new Float32Array(n*4),idx=new Uint32Array(n*6);let q=0;
    its.forEach((it,i)=>{if(it.sy==null||it.sy+it.sh>H)return;const [x0,y0,x1,y1]=it.box,u0=(it.sx+1)/W,u1=(it.sx+1+(x1-x0)*K)/W,v0=1-(it.sy+1)/H,v1=1-(it.sy+1+(y1-y0)*K)/H,b=i*.02,z=it.z;
      const C=[[x0,-y1,u0,v1],[x1,-y1,u1,v1],[x1,-y0,u1,v0],[x0,-y0,u0,v0]];
      C.forEach(([px,py,u,v],j)=>{pos.set([px,py,b],(q*4+j)*3);uv.set([u,v],(q*4+j)*2);an.set([it.x,it.lift||0,2*it.y],(q*4+j)*3);fa[q*4+j]=it.fade??1});idx.set([q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3],q*6);q++});
    g.setAttribute('position',new T.BufferAttribute(pos.subarray(0,q*12),3));g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,q*8),2));g.setAttribute('anchor',new T.BufferAttribute(an.subarray(0,q*12),3));g.setAttribute('fade',new T.BufferAttribute(fa.subarray(0,q*4),1));g.setIndex(new T.BufferAttribute(idx.subarray(0,q*6),1))}
}

/* The ground: each painted chunk a plane, its picture as painted (the finer one when the painter has it), with what stands on it as
   one mesh of pictures turned to the camera; the painter's own plan of what to paint and when, kept by drawing its view (WorldArt
   draw) onto a sheet the size of a pixel */
class Ground3D{
  constructor(V){this.V=V;this.planes=new Map();this.dot=mkcv(1,1).getContext('2d')}
  sync(x0,y0,x1,y1){const V=this.V,T=THREE,A=WorldArt,cols=A.cols,c0=Math.max(0,Math.floor(x0/CHUNK)),c1=Math.min(cols-1,Math.floor(x1/CHUNK)),r0=Math.max(0,Math.floor(y0/CHUNK)),r1=Math.min(A.rows-1,Math.floor(y1/CHUNK)),want=new Set();
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const k=cy*cols+cx,rec=A.chunks.get(k);want.add(k);if(!rec)continue;const [X,Y,w,h]=A.rect(cx,cy),seen=typeof seenAny!=='function'||seenAny(X,Y,X+w,Y+h);
      const nrec=cy>0?A.chunks.get(k-cols)||null:null;let p=this.planes.get(k);if(p&&(p.rec!==rec||p.nrec!==nrec)){this.drop(k);p=null}
      if(!p){const L=Ground3D.laid(rec,nrec,X,Y,w,h),geo=relief(X,Y,w,h,WORLD3D.step,liftAt),R={X,Y,w,h,N:L.N},tex=V.tex(L.pic),sh=Ground3D.data(L.shown,w,h+L.N),fill=Ground3D.data(L.fill,L.fw,L.fh,true);
        const mesh=new T.Mesh(geo,V.relief(new T.MeshLambertMaterial({map:tex}),sh,fill,R));mesh.receiveShadow=true;mesh.userData.ground=true;
        const props=this.props(rec,rec.fcv&&rec.fr>1?rec.fr:1,X,Y,w,h);p={rec,nrec,mesh,tex,sh,fill,R,props,flat:null,ed:[]};V.scene.add(mesh);if(props)V.scene.add(props);this.planes.set(k,p)}
      // (its south and east edges are its neighbours' first rows: stood again when those are painted, else land read before them (a
      //  guess of its height) left a gap to them; the owner, 2026-12-14, "check pathfindings and camera on those hills and mountains")
      const ed=[cy<A.rows-1&&A.chunks.get(k+cols)||null,cx<cols-1&&A.chunks.get(k+1)||null,cy<A.rows-1&&cx<cols-1&&A.chunks.get(k+cols+1)||null];
      if(ed.some((e,i)=>e!==p.ed[i])){if(p.ed.length){const g=relief(X,Y,w,h,WORLD3D.step,liftAt);p.mesh.geometry.dispose();p.mesh.geometry=g;if(p.flat)p.flat.geometry=g}p.ed=ed}
      // (the flat sheet laid on this land too: Flat3D's picture, read where it shows)
      if(!p.flat&&V.flatTex){p.flat=new T.Mesh(p.mesh.geometry,V.relief(new T.MeshBasicMaterial({map:V.flatTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),p.sh,null,p.R,true));
        p.flat.frustumCulled=false;p.flat.renderOrder=1;V.scene.add(p.flat)}
      p.mesh.visible=seen;if(p.flat)p.flat.visible=seen;if(p.props)p.props.visible=seen}
    for(const k of [...this.planes.keys()])if(!want.has(k)&&this.planes.size>40)this.drop(k)}
  // (each chunk's ground drawn only for the rows the camera sees, b: View3D seen; 131072 triangles a frame were 4 whole chunks)
  rows(b){for(const p of this.planes.values())drapeRows(p.mesh.geometry,b)}
  drop(k){const p=this.planes.get(k);if(!p)return;this.V.scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();p.tex.dispose();p.sh.dispose();p.fill.dispose();
    if(p.flat){this.V.scene.remove(p.flat);p.flat.material.dispose()}
    if(p.props){this.V.scene.remove(p.props);p.props.geometry.dispose();p.props.material.uniforms.map.value.dispose();p.props.material.dispose()}this.planes.delete(k)}
  /* (what a chunk's land is drawn with: pic, its painted picture (the finer one when there is one) with the north chunk's last N rows
     over it (its land lifted as far as N px shows there); shown, a byte a game px of pic: the lift of the ground that px shows (255:
     none drawn; 250 where the north chunk is not painted yet: never this land's); fill, a px each 2 game px of its own land: the colour of
     the ground there where it shows in pic, else the nearest that shows (behind a ridge, under a lip)) */
  static laid(rec,nrec,X,Y,w,h){const N=Math.ceil(WORLD_TERRAIN.liftMax*WORLD_TERRAIN.lh/2)+1,H=h+N,src=o=>o.fcv&&o.fr>1?o.fcv:o.cv,fr=rec.fcv&&rec.fr>1?rec.fr:1;
    const pic=mkcv(w*fr,H*fr),g=pic.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src(rec),0,0,w*fr,h*fr,0,N*fr,w*fr,h*fr);
    if(nrec){const s=src(nrec),k=s.width/w;g.drawImage(s,0,(h-N)*k,w*k,N*k,0,0,w*fr,N*fr)}
    const shown=new Uint8Array(w*H),row=(o,j,s)=>{const D=o.dep,b=(s-Y+N)*w,e=j*w;if(!D)return;for(let x=0;x<w;x++){const d=D[e+x];shown[b+x]=d<0?255:d-s>249?249:d<s?0:d-s}};
    for(let s=Y-N;s<Y+h;s++){const j=s-Y;if(j>=0)row(rec,j,s);else if(nrec)row(nrec,h+j,s);else shown.fill(250,(s-Y+N)*w,(s-Y+N+1)*w)}
    // (the fill a px each 2 game px: what only shows behind a ridge needs no finer; 20 to 56 ms a chunk a game px each, 2026-12-14)
    const c=mkcv(w,H),cg=c.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(pic,0,0,w,H);const P=new Uint32Array(cg.getImageData(0,0,w,H).data.buffer),fw=w>>1,fh=h>>1,n0=fw*fh,
      fill=new Uint8Array(n0*4),F=new Uint32Array(fill.buffer),q=new Int32Array(n0),done=new Uint8Array(n0),LI=rec.lift,lf=rec.fr||1,A=0xff000000;let n=0;
    for(let v=0;v<fh;v++)for(let u=0;u<fw;u++){const x=2*u,y=2*v,L=LI?LI[y*w+x]/lf:0,j=Math.round(y+N-L);if(j<0||j>=H)continue;const s=shown[j*w+x];if(s!==255&&Math.abs(s-L)>2)continue;const i=v*fw+u;F[i]=P[j*w+x]|A;done[i]=1;q[n++]=i}
    // (behind a ridge: the nearest that shows, one step at a time out from all that show)
    let left=n0-n;const go=(b,i)=>{if(!done[b]){done[b]=1;F[b]=F[i];q[n++]=b;left--}};
    for(let a=0;a<n&&left>0;a++){const i=q[a],u=i%fw;if(u>0)go(i-1,i);if(u<fw-1)go(i+1,i);if(i>=fw)go(i-fw,i);if(i+fw<n0)go(i+fw,i)}
    return{pic,shown,fill,fw,fh,N}}
  // (a byte sheet as a texture, a px each: colour (sRGB) or the shown lifts)
  static data(d,w,h,col=false){const T=THREE,t=new T.DataTexture(col?d:Ground3D.rgba(d),w,h);t.magFilter=t.minFilter=col?T.LinearFilter:T.NearestFilter;if(col)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
  static rgba(d){const o=new Uint8Array(d.length*4);for(let i=0;i<d.length;i++)o[i*4]=d[i];return o}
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
   puts it (an instance each), as high as its piece's lift. The pieces with no model (a gate's dark, a flag, the moat's lap, a cut
   corner's strip) are stood as pictures, as before. A ring made again when its picture is (TownWall art) */
class Walls3D{
  constructor(V,U){this.V=V;this.U=U;this.rings=new Map();this.laid=new Set();this.mods=new Map()}
  sync(x0,y0,x1,y1){const V=this.V,seen=new Set();this.laid.clear();let made=0;
    for(const t of TOWNS){const r=typeof TownWall!=='undefined'&&TownWall.of(t);if(!r||t.x<x0-500||t.x>x1+500||t.y<y0-500||t.y>y1+500)continue;seen.add(t);
      let A;try{A=TownWall.art(t,r)}catch(e){continue}let o=this.rings.get(t);if(o&&o.A!==A){this.drop(t);o=null}
      if(!o){if(made>=1)continue;made++;o=this.make(A);this.rings.set(t,o)}
      const B=o.bands,on=q=>(B.get(q)||[q]).every(p=>seenTile(p.tx,p.ty));for(const [g,list] of o.groups){const m=new THREE.Matrix4();list.forEach((q,i)=>{const s=on(q)?1:0;m.makeScale(s,s,s);m.setPosition(q.x-q.mod.dx/2,Walls3D.up(B,q)/C3,2*(q.y-q.mod.dy/2));g.setMatrixAt(i,m);if(s)for(const p of B.get(q)||[q])this.laid.add(p)});g.instanceMatrix.needsUpdate=true}}
    for(const t of [...this.rings.keys()])if(!seen.has(t))this.drop(t)}
  has(q){return this.laid.has(q)}
  drop(t){const o=this.rings.get(t);if(o)for(const [g,L] of o.groups){this.V.scene.remove(g);if(L[0].mod.own){g.geometry.dispose();g.material.map.dispose();g.material.dispose()}}this.rings.delete(t)}
  /* (a ring's pieces with a model, a mesh a module, an instance a piece; peacetime's: none cut away for a fight. A cut corner's
     strips (mod.band): one instance of its corner's model by its first strip, the rest laid with it (bands: the first's strips)) */
  make(A){const by=new Map(),bands=new Map(),lead=new Map();for(const q of A)if(q.mod&&q.mod.R&&!q.room&&!q.crest){const b=q.mod.band;
      if(b){if(lead.has(b)){bands.get(lead.get(b)).push(q);continue}lead.set(b,q);bands.set(q,[q])}const k=q.mod.own?b:q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const groups=new Map(),m=new THREE.Matrix4();for(const list of by.values()){const d=list[0].mod,M=this.mod(d.R,!!d.band,d.own);if(!M)continue;const g=new THREE.InstancedMesh(M.geo,M.mat,list.length);g.castShadow=g.receiveShadow=true;
      list.forEach((q,i)=>{m.makeTranslation(q.x-q.mod.dx/2,Walls3D.up(bands,q)/C3,2*(q.y-q.mod.dy/2));g.setMatrixAt(i,m)});cullBy(g);this.V.scene.add(g);groups.set(g,list)}
    return{A,groups,bands}}
  // (a piece's lift: a cut corner's its strips' mean)
  static up(B,q){const L=B.get(q);return L?Math.round(L.reduce((s,p)=>s+p.up,0)/L.length):q.up}
  // (a module's mesh: its faces, at a game px two of its picture's; its texels as painted where its picture shows that face)
  //  (a cut corner's (aslant) its own parts only, the d's: not the walls it joins for its outline's sake; one with a part fallen
  //   (own: what of it stands, scenedraw.js DefenceArt strips') its own mesh, not kept, its texels elsewhere none)
  mod(R,aslant,own){let M=!own&&this.mods.get(R);if(M)return M;const I=R.I,N=R.N,F=I.F,D=R.D,ix=new Map(F.map((f,k)=>[f,k])),faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3&&(!aslant||/^d/.test(f.part||'')));if(!faces.length)return null;
    const col=(f,u,v)=>{const a=(u-(f.uo||0))/f.su,Q=[0,1,2].map(i=>f.O[i]+f.eu[i]*a+f.ev[i]*v),x=Math.floor(R.ox+Q[0]),y=Math.floor(R.oy+Q[1]-Q[2]);
      if(own&&!own(Math.floor(Q[0]),Math.round(Q[1]),Q[2]))return[0,0,0,0];
      if(x>=0&&y>=0&&x<N&&y<N){const i=y*N+x;if(I.fi[i]===ix.get(f)&&D[i*4+3])return[D[i*4],D[i*4+1],D[i*4+2],255]}return PX.faceTexel({seed:7},f,u,v)};
    const {geo,sheet}=facesMesh(faces,col,([x,gs,zz],f)=>[x/2,(zz+(f.prio||0)*.002)/2/C3,gs]);
    M={geo,mat:this.V.veiled(new THREE.MeshLambertMaterial({map:this.V.tex(sheet),side:THREE.DoubleSide,alphaTest:own?.5:0}),this.U)};if(!own)this.mods.set(R,M);return M}
}

/* The holdings' buildings: each built lot its model's faces at the finer detail (lotModel), each face's own colours on a sheet of
   the lot's (PX.faceTexel), placed as the map places its picture (lotDrawBox, modelOffset) with its heights stood up by 1/cos of
   the pitch, so the view facing north at its own pitch shows the 2D picture; its windows lit at night. A few laid a frame */
// (a building's model as a mesh, its picture n px across with its top left at (x, y) as the 2D map draws it: each face's points where
//  that picture shows them facing north, lit, its windows a glow by night (glowAt); under the veil U)
function modelMesh(V,m,x,y,n,U){const T=THREE,F=m&&m.px&&m.px.F,off=F&&modelOffset(m);if(!off)return null;const [ex,ey]=off,q=n/m.cell,up=q/C3,faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
  const {geo,sheet,wm}=facesMesh(faces,(f,u,v)=>PX.faceTexel(m,f,u,v),([X,gs,zz],f)=>[x+(X+ex)*q,(zz+(f.prio||0)*.002)*up,2*(y+(gs+ey)*q)]);
  const mat=V.veiled(new T.MeshLambertMaterial({map:V.tex(sheet),side:T.DoubleSide,emissiveMap:wm?V.tex(wm):null,emissive:wm?0xffe2b0:0,emissiveIntensity:0}),U),mesh=new T.Mesh(geo,mat);
  mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=0;return mesh}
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
        if(o&&o.mesh)o.mesh.visible=on}}
    for(const l of [...this.lots.keys()])if(!seen.has(l)&&this.lots.size>160)this.drop(l)}
  // (is its building laid in 3D: its entry on the map's list then draws only what is not the building: World3D figures)
  has(l){const o=this.lots.get(l);return !!(o&&o.mesh&&o.mesh.visible)}
  drop(l){const o=this.lots.get(l);if(o&&o.mesh){this.V.scene.remove(o.mesh);dropMesh(o.mesh)}this.lots.delete(l)}
  make(t,l,key){const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N);let m;try{m=lotModel(t,l,2)}catch(e){return null}
    const mesh=modelMesh(this.V,m,bx,by,bn);if(!mesh)return null;this.V.scene.add(mesh);return{key,mesh}}
  night(a){for(const o of this.lots.values())glowAt(o.mesh,a)}
  // (its ground's lift, as its entry on the map's list stands: World3D figures)
  lift(l,u){const o=this.lots.get(l);if(o&&o.mesh)o.mesh.position.y=u}
}

/* What lies flat on the ground, as the 2D map's passes flat and splashes draw it, on one sheet a little wider than the view, laid just
   over the ground: the realms' tint, the tracks, the estates' fields and yards (kept: made again as the view moves on, or after a
   while), and over them each frame the ground's life: the grass in the wind (terrainEnts), the water's glints and the fish
   (drawEnv 0), the ripples and the flyers' shadows (ambientFlat), at the scene's fine px */
class Flat3D{
  // (its picture laid on each chunk's land as it stands: Ground3D's flat meshes, V.flatTex over V.flatR)
  constructor(V){this.V=V;this.kept=mkcv(64,64);this.cv=mkcv(64,64);this.tex=V.flatTex=V.tex(this.cv);this.at=null;this.c=null;this.t=0;this.lt=0;this.grass=new Grass3D(V);this.stand=new Stand3D(V)}
  // (B: the box the camera sees (View3D seen); the kept part made again too when the view leaves the box it was made for)
  sync(F,B){const cam=F.cam,FL=WORLD3D.flat,now=performance.now(),r=typeof sceneRes==='function'?sceneRes():1,K=this.kept,was=ctx,vw=VW,vh=VH,k=this.kb;
    const made=!k||Math.hypot(cam.x-this.at.x,cam.y-this.at.y)>=FL.move||now-this.t>=FL.ms||B.x<k.x||B.y<k.y||B.x+B.w>k.x+k.w||B.y+B.h>k.y+k.h;
    if(!made&&now-this.lt<World3D.pace.get('life'))return;this.lt=now;const w=made?B.w:k.w,h=made?B.h:k.h;
    if(made){this.at={x:cam.x,y:cam.y};this.t=now;this.kb=B;this.c={x:B.x,y:B.y};
      if(K.width!==w||K.height!==h){K.width=w;K.height=h}const g=K.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
      ctx=g;VW=w;VH=h;this.stand.begin();LOT_STAND.to=this.stand;try{drawLand(this.c,'tint');if(MapCam.shows('tracks'))drawTracks(this.c);drawEstates(this.c,F.V)}catch(e){}finally{ctx=was;VW=vw;VH=vh;LOT_STAND.to=null}this.stand.end()
      this.V.flatR.value.set(this.c.x,this.c.y,w,h)}
    const c=this.c,W=w*r,H=h*r;let whole=made;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;this.tex.dispose();whole=true}
    const g=this.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(K,0,0,W,H);g.setTransform(r,0,0,r,0,0);
    ctx=g;VW=w;VH=h;const life=MapCam.shows('life'),S=yourSight(F.V);TGRASS.stand=this.grass;
    // (the flyers' shadows only in your sight, as the 2D map shows them: out of it the fog lays the land as you remember it)
    try{if(typeof viewSeen==='function')viewSeen(c);if(life&&!F.fight)drawSafe(drawEnv,c,F.V,0);drawSafe(terrainEnts,[],c);
      if(life){g.save();g.beginPath();for(const e of S.eyes){g.moveTo(e.x-c.x+e.r,e.y-c.y);g.arc(e.x-c.x,e.y-c.y,e.r,0,2*Math.PI)}g.clip();drawSafe(ambientFlat,c);g.restore()}}
    finally{ctx=was;VW=vw;VH=vh;TGRASS.stand=null}
    this.grass.end(r>1);if(whole||!this.part(S,c,r,W,H))this.tex.needsUpdate=true}
  // (between its makings only the part of the sheet round your sight uploaded (WORLD3D.flat live): the ground's life moves only there
  //  (fog.js VIEW_SEEN: land out of your sight drawn still, the flyers' shadows not at all), so the rest is as last uploaded. false:
  //  it is most of the sheet (uploaded whole). Copied to a sheet of its own size, then into the texture (flipped: its rows from the foot)
  part(S,c,r,W,H){const L=WORLD3D.flat.live,p=L.pad,x0=Math.max(0,Math.floor((S.x0-S.rm-p-c.x)*r)),y0=Math.max(0,Math.floor((S.y0-S.rm-p-c.y)*r)),
      x1=Math.min(W,Math.ceil((S.x1+S.rm+p-c.x)*r)),y1=Math.min(H,Math.ceil((S.y1+S.rm+p-c.y)*r)),w=x1-x0,h=y1-y0;
    if(w<=0||h<=0)return true;if(w*h>L.most*W*H)return false;
    const b=this.bit||(this.bit={cv:mkcv(w,h),v:new THREE.Vector2()});if(!b.tex)b.tex=new THREE.Texture(b.cv);if(b.cv.width!==w||b.cv.height!==h){b.cv.width=w;b.cv.height=h}
    const g=b.cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(this.cv,x0,y0,w,h,0,0,w,h);this.V.r.copyTextureToTexture(b.v.set(x0,H-y1),b.tex,this.tex);return true}
}

/* Pictures stood on their feet as cards turned to the camera, as the props are (View3D standMat), one mesh of them on one texture,
   made again each pass (begin, put or card, end), its room grown as it needs: each card its anchor (a point of the 2D map as drawn,
   lifted: its ground row depAt's), its corners about it (game px across, under and over it) and its part of the texture */
class Cards3D{
  constructor(V,tex){this.V=V;this.tex=tex;this.cap=0;this.q=0;this.fresh=false;this.mesh=null}
  begin(){this.q=0;this.fresh=true}
  // (a card on the map's px (x, y), from x0 to x1 across, y0 to y1 up (game px); its texture's u0 to u1, v0 its bottom to v1 its top)
  card(x,y,x0,x1,y0,y1,u0,u1,v0,v1){const d=depAt(x,y);this.put(x,(d-y)/C3,2*d,x0,x1,y0,y1,u0,u1,v0,v1)}
  put(ax,ay,az,x0,x1,y0,y1,u0,u1,v0,v1){if(this.q>=this.cap)this.room(this.q+1);const q=this.q++,o=q*12,k=q*8,an=this.an.array,P=this.pos.array,U=this.uv.array;
    for(let j=0;j<12;j+=3){an[o+j]=ax;an[o+j+1]=ay;an[o+j+2]=az}
    P[o]=x0;P[o+1]=y0;P[o+3]=x1;P[o+4]=y0;P[o+6]=x1;P[o+7]=y1;P[o+9]=x0;P[o+10]=y1;U[k]=u0;U[k+1]=v0;U[k+2]=u1;U[k+3]=v0;U[k+4]=u1;U[k+5]=v1;U[k+6]=u0;U[k+7]=v1}
  // (room for n cards, what is in it kept; the mesh made with the first)
  room(n){const T=THREE,cap=Math.max(1024,1<<Math.ceil(Math.log2(n))),idx=new Uint32Array(cap*6);for(let q=0;q<cap;q++)idx.set([q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3],q*6);
    const A=k=>new T.BufferAttribute(new Float32Array(cap*k*4),k),an=A(3),pos=A(3),uv=A(2);
    if(this.cap){an.array.set(this.an.array);pos.array.set(this.pos.array);uv.array.set(this.uv.array)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setAttribute('anchor',an);geo.setIndex(new T.BufferAttribute(idx,1));
    if(!this.mesh){this.mesh=new T.Mesh(geo,this.V.standMat(this.tex));this.mesh.frustumCulled=false;this.mesh.renderOrder=1;this.V.scene.add(this.mesh)}
    else{this.mesh.geometry.dispose();this.mesh.geometry=geo}
    this.cap=cap;this.an=an;this.pos=pos;this.uv=uv}
  // (a pass made afresh (begin): its cards shown; on: drawn at all)
  end(on=true){if(this.mesh)this.mesh.visible=on;if(!this.fresh||!this.mesh)return;this.fresh=false;this.mesh.geometry.setDrawRange(0,this.q*6);this.an.needsUpdate=this.pos.needsUpdate=this.uv.needsUpdate=true}
}

/* The grass stood up: each clump the ground's life would lay flat (worldterrain.js terrainEnts, TGRASS.stand) a card on its foot,
   its picture the atlas's (PX.flora grassAtlas: a row a kind and variant, a column a lean); made again as the life is (Flat3D), its
   clumps those in the view, each leaning as the wind leans it there. Lying flat on the sheet, turned or tilted they read as smudges
   (the owner, 2026-12-14: "Ok fix them") */
class Grass3D extends Cards3D{
  constructor(V){super(V,null)}
  // (clump k of a chunk's grass Gr (fine px at r): its foot where the sheet would lay it (its anchor kept with the clump), its
  //  picture the atlas's row and lean; the card round its foot as the picture lies round it (its foot at col 5, row 9))
  add(Gr,k,r,row,lean){const FL=PX.flora;if(!this.tex)this.tex=this.V.tex(FL.grassAtlas());const A=Gr.A3||(Gr.A3=new Float32Array(Gr.n*3).fill(NaN)),i=k*3;
    if(A[i]!==A[i]){const x=Gr.X[k]/r,y=Gr.Y[k]/r,d=depAt(x,y);A[i]=x;A[i+1]=(d-y)/C3;A[i+2]=2*d}
    const n=FL.lean,R=FL.GRASS_KINDS.length*4;this.put(A[i],A[i+1],A[i+2],-5/r,(FL.GW-5)/r,-(FL.GH-9)/r,9/r,(lean+n)/(2*n+1),(lean+n+1)/(2*n+1),1-(row+1)/R,1-row/R)}
}

/* (pictures packed in rows on one sheet, each kept by its key and sub (a crop's plot and lean): get gives its place, drawing it
   there the first time; full, nothing more given until it is cleared, at the next pass's start) */
class Atlas3D{
  constructor(S){this.cv=mkcv(S,S);this.g=this.cv.getContext('2d');this.clear()}
  clear(){this.m=new Map();this.x=1;this.y=1;this.row=0;this.full=false;this.dirty=true;this.g.clearRect(0,0,this.cv.width,this.cv.height)}
  get(key,sub,w,h,draw){let L=this.m.get(key);const o=L&&L[sub];if(o)return o;const S=this.cv.width;if(this.x+w+1>S){this.x=1;this.y+=this.row+1;this.row=0}
    if(w+2>S||this.y+h+1>this.cv.height){this.full=true;return null}const r={x:this.x,y:this.y,w,h};this.x+=w+1;this.row=Math.max(this.row,h);
    const g=this.g;g.save();try{g.translate(r.x,r.y);g.beginPath();g.rect(0,0,w,h);g.clip();g.imageSmoothingEnabled=false;draw(g)}finally{g.restore()}
    if(!L)this.m.set(key,L=[]);L[sub]=r;this.dirty=true;return r}
}

/* What stands in the estates' fields and the dressing by the houses, stood up (structures.js drawLotGround, LOT_STAND): each crop's
   plants row by row, a card for each stretch of a row on the row's foot, leaning as the wind leans them (CropWind); what stands in a
   field (stooks, haystacks, fruit trees, palms) a card each on its foot; a dressing's standing part (a garden's rows, its fence or
   hedge, barrels, a bench) in bands across it, each on its own bottom row. Flat on the sheet they lay like rugs, turned or tilted (the
   owner, 2026-12-14) */
class Stand3D extends Cards3D{
  constructor(V){const A=new Atlas3D(WORLD3D.stand.atlas);super(V,V.tex(A.cv));this.at=A}
  begin(){if(this.at.full)this.at.clear();super.begin()}
  end(on){if(this.at.dirty){this.at.dirty=false;this.tex.needsUpdate=true}super.end(on)}
  // (a part sx, sy, w x h of the picture placed at r on the sheet, its foot (fx, fy): picture fine px, z a game px; the picture's
  //  corner at the map's (X, Y))
  part(r,sx,sy,w,h,fx,fy,X,Y,z){const A=this.at.cv,W=A.width,H=A.height;
    this.card(X+fx/z,Y+fy/z,(sx-fx)/z,(sx+w-fx)/z,(fy-sy-h)/z,(fy-sy)/z,(r.x+sx)/W,(r.x+sx+w)/W,1-(r.y+sy+h)/H,1-(r.y+sy)/H)}
  // (an estate's picture s at the map's (X, Y): its crops and the things standing in its fields)
  estate(s,X,Y){const z=s.z,W=WORLD3D.stand.cut;
    for(const p of s.crops||[]){const P=PX.CROP_PLANTS[p.kind],f=p.fine,N=TILE*f,lean=CropWind.leanOf(p);if(!P)continue;
      const r=this.at.get(p,lean+2,N,N,g=>{const sp=CropWind.sprite(p,lean);g.clip(CropWind.mask(p));g.drawImage(sp,0,0)});if(!r)continue;
      // (a row's plants stand on its foot (PX.worldCropFine: rows R fine px apart from off); a row from the plot below reaching in
      //  stands on its own foot under it)
      const R=P.row,off=(((p.variant|0)%4+4)%4>>1)*3,x0=X+p.tx*TILE-s.x,y0=Y+p.ty*TILE-s.y;
      for(let b=-1;b*R+off<N;b++){const F=b*R+off+R-1,ya=Math.max(0,F-R+1),yb=Math.min(N-1,F);if(ya>yb)continue;for(let x=0;x<N;x+=W)this.part(r,x,ya,Math.min(W,N-x),yb-ya+1,x+W/2,F+1,x0,y0,f)}}
    if(s.up)this.banded(s.up,X,Y,s.width/z);
    for(const t of s.things||[]){const S=t.S,n=S.width,r=this.at.get(S,0,n,n,g=>g.drawImage(thingPic(S),0,0));if(r)this.part(r,0,0,n,n,S.ax,S.ay+1,X+(t.x-S.ax)/z,Y+(t.y-S.ay)/z,z)}}
  // (a dressing's standing part up, w game px wide, at the map's (X, Y): in bands of WORLD3D.stand.cut fine px, each cell with
  //  anything in it on its own bottom row, each cell its own place on the sheet)
  banded(up,X,Y,w){const z=up.width/w,C=WORLD3D.stand.cut,cells=up.cells||(up.cells=standCells(up,C));
    for(let i=0;i<cells.length;i+=2){const cx=cells[i],cy=cells[i+1],r=this.at.get(up,i>>1,C,C,g=>g.drawImage(up,-cx,-cy));if(r)this.part(r,0,0,C,C,C/2,C,X+cx/z,Y+cy/z,z)}}
}
// (the cells c x c of a picture with anything that stands in them (alpha over half): their corners, x, y pairs)
function standCells(cv,c){const W=cv.width,H=cv.height,D=cv.getContext('2d').getImageData(0,0,W,H).data,o=[];
  for(let y=0;y<H;y+=c)for(let x=0;x<W;x+=c){let on=false;for(let j=y;j<Math.min(H,y+c)&&!on;j++)for(let i=x;i<Math.min(W,x+c);i++)if(D[(j*W+i)*4+3]>127){on=true;break}if(on)o.push(x,y)}return o}
// (what stands in a field (PX.worldCropThingFine: a its mask, 1 its px, 2 its dark rim), as a picture once)
function thingPic(S){if(S.cv3)return S.cv3;const N=S.width,c=mkcv(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),D=im.data;
  for(let i=0;i<N*N;i++){const a=S.a[i];if(!a)continue;if(a===2)D.set([30,28,30,255],i*4);else D.set([S.rgb[i*3],S.rgb[i*3+1],S.rgb[i*3+2],255],i*4)}g.putImageData(im,0,0);return S.cv3=c}

/* The veil: what the 2D map lays over everything it drew, the fog of war (fog.js drawWorldFog) and the night (WorldFrame night: the
   light map, the fires' glow), drawn twice on sheets over the view and round it, once on black and once on mid grey. Each is the
   scene times M plus A (darkening, covering and lighting all are), so black gives A and grey M/2 + A: every material in the scene
   then takes its colour times M plus A at the ground point under it (View3D veiled; a picture standing, at its foot) */
class Veil3D{
  constructor(V){this.V=V;this.a=mkcv(64,64);this.g=mkcv(64,64);this.ta=V.raw(this.a);this.tg=V.raw(this.g);V.veilU.veilA.value=this.ta;V.veilU.veilG.value=this.tg}
  // (B: the box the camera sees, its feet's and its pictures' (View3D seen))
  sync(F,B){const r=WORLD3D.veil.res,w=B.w,h=B.h,W=Math.ceil(w*r),H=Math.ceil(h*r),c={x:B.x,y:B.y},was=ctx,vw=VW,vh=VH,LQ=LIGHTQ,a=typeof darkness==='function'?darkness():0;
    for(const [cv,t] of [[this.a,this.ta],[this.g,this.tg]])if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;t.dispose()}
    // (the lights queued as the entries drew, at the view's corner: moved to the sheet's)
    LIGHTQ=LQ.map(L=>Object.assign({},L,{x:L.x+F.cam.x-c.x,y:L.y+F.cam.y-c.y}));
    try{for(const [cv,base] of [[this.a,'#000'],[this.g,'#808080']]){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=base;g.fillRect(0,0,W,H);g.setTransform(r,0,0,r,0,0);
      ctx=g;VW=w;VH=h;if(!CHEAT.noFog)drawSafe(drawWorldFog,c,F.V);drawSafe(()=>WorldFrame.prototype.night.call({cam:c}))}}
    finally{ctx=was;VW=vw;VH=vh;LIGHTQ=LQ}
    this.ta.needsUpdate=this.tg.needsUpdate=true;this.V.veilU.veilR.value.set(c.x,c.y,w,h);return a}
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
    this.flatR={value:new T.Vector4(0,0,1,1)};this.flatTex=null;this.veilU={veilA:{value:null},veilG:{value:null},veilR:{value:new T.Vector4(0,0,1,1)},known:{value:null},knownR:{value:new T.Vector4(0,0,1,1)}};this.P=null}
  tex(c){const t=new THREE.Texture(c);t.needsUpdate=true;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return t}
  // (a sheet read as it is, smooth, its top row at v 0 as the veil's sample reads it (not flipped: the fog and the night were mirrored
  //  about the view's middle, hidden while the veil's box was centred on it; found 2026-12-14))
  raw(c){const t=new THREE.Texture(c);t.flipY=false;t.needsUpdate=true;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace;return t}
  // (a material under the veil: its colour, as it will be shown, times M plus A at the ground point under it (Veil3D))
  veiled(m,U=this.veilU){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
      s.vertexShader='uniform vec4 veilR;varying vec2 vVeil;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 vw3=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvw3=instanceMatrix*vw3;\n#endif\nvw3=modelMatrix*vw3;vVeil=(vec2(vw3.x,vw3.z*.5-vw3.y*'+C3.toFixed(6)+')-veilR.xy)/veilR.zw;');
      s.fragmentShader='uniform sampler2D veilA,veilG;varying vec2 vVeil;\n'+s.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n'+VEIL_GLSL)};
    m.customProgramCacheKey=()=>'veil';return m}
  // (a material laid on the land as it stands (relief): its px of the land's picture (map) read where its ground shows in it (shown:
  //  that px's ground's lift within tol of its own), else its fill (the nearest that shows); flat: the flat sheet's picture (map, laid
  //  over flatR) where the land's own picture shows that ground, nothing elsewhere)
  relief(m,sh,fill,R,flat=false){const T=THREE,u={shown:{value:sh},tR:{value:new T.Vector4(R.X,R.Y-R.N,R.w,R.h+R.N)},tol:{value:WORLD3D.relief.tol}};this.veiled(m);const vb=m.onBeforeCompile;
    if(flat)u.flatR=this.flatR;else{u.fill={value:fill};u.tY={value:new T.Vector2(R.Y,R.h)}}
    m.onBeforeCompile=s=>{vb(s);Object.assign(s.uniforms,u);
      s.vertexShader='varying vec3 vG;varying float vUp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 tw=modelMatrix*vec4(transformed,1.);vG=vec3(tw.x,tw.z*.5,tw.y*'+C3.toFixed(6)+');vUp=normal.y;}');
      s.fragmentShader='uniform sampler2D shown'+(flat?';uniform vec4 tR,flatR;':',fill;uniform vec4 tR;uniform vec2 tY;')+'uniform float tol;varying vec3 vG;varying float vUp;\n'+(flat?'':HIDDEN_GLSL)+s.fragmentShader.replace('#include <map_fragment>',flat?
        '{float s_=vG.y-vG.z;vec2 pu=vec2((vG.x-tR.x)/tR.z,(s_-tR.y)/tR.w);float ls=texture2D(shown,pu).r*255.;if(ls<254.5&&abs(ls-vG.z)>=tol)discard;vec2 fu=vec2((vG.x-flatR.x)/flatR.z,(s_-flatR.y)/flatR.w);if(fu.x<0.||fu.x>1.||fu.y<0.||fu.y>1.)discard;diffuseColor*=texture2D(map,vec2(fu.x,1.-fu.y));}':
        '{float s_=vG.y-vG.z;vec2 pu=vec2((vG.x-tR.x)/tR.z,(s_-tR.y)/tR.w);float ls=texture2D(shown,pu).r*255.;diffuseColor*=ls>254.5||abs(ls-vG.z)<tol?texture2D(map,vec2(pu.x,1.-pu.y)):vec4(hidden(texture2D(fill,vec2(pu.x,(vG.y-tY.x)/tY.y)).rgb),1.);}')};
    m.customProgramCacheKey=()=>flat?'relief-flat':'relief';return m}
  // (pictures stood on their feet: each quad's corners about its anchor in the camera's own plane, so it stands as the 2D picture does,
  //  as deep as its foot; its own small step nearer (position z) for one drawn later on the same foot)
  //  How much of each is drawn (fade: a share per quad, the sheets' (Sheet3D); known: how dark the fog lays the land under its foot
  //  (Known3D), the map's only, read where it stands), in a 4 x 4 dither of the screen's px, so a picture fades without going soft;
  //  one not drawn at all not laid on the screen (its corners off it)
  standMat(tex,U=this.veilU,light=this.light,fade=false,xray=false){const D={},K=WORLD3D.known,X=WORLD3D.xray,f=v=>v.toFixed(4);if(fade)D.FADE='';if(U.known&&this.r.capabilities.vertexTextures)D.KNOWN='';
    if(xray)Object.assign(D,{XRAY:'',XNEAR:f(X.near),XCOL:'vec4('+X.tint.map(f).join()+','+f(X.a)+')'});
    const m=new THREE.ShaderMaterial({defines:D,uniforms:Object.assign({map:{value:tex},light:{value:light}},U),side:THREE.DoubleSide,
    ...(xray?{transparent:true,depthWrite:false,depthFunc:THREE.GreaterDepth}:{}),
    vertexShader:'attribute vec3 anchor;\n#ifdef FADE\nattribute float fade;\n#endif\n#ifdef KNOWN\nuniform sampler2D known;uniform vec4 knownR;\n#endif\nuniform vec4 veilR;varying vec2 st,vVeil;varying float vFade;void main(){vec2 g=vec2(anchor.x,anchor.z*.5-anchor.y*'+f(C3)+');float a=1.;\n#ifdef FADE\na=fade;\n#endif\n#ifdef KNOWN\na*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(g-knownR.xy)/knownR.zw).r);\n#endif\nvFade=a;if(a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 p=modelViewMatrix*vec4(anchor,1.);p.xyz+=position;\n#ifdef XRAY\np.z+=XNEAR;\n#endif\ngl_Position=projectionMatrix*p;st=uv;vVeil=(g-veilR.xy)/veilR.zw;}',
    fragmentShader:'uniform sampler2D map,veilA,veilG;uniform vec3 light;varying vec2 st,vVeil;varying float vFade;'+DITHER_GLSL+'void main(){vec4 c=texture2D(map,st);if(c.a<.5||vFade<1.&&vFade<=dith(gl_FragCoord.xy))discard;gl_FragColor=vec4(c.rgb*light,1.);\n#ifdef XRAY\ngl_FragColor=XCOL;\n#endif\n\n#include <colorspace_fragment>\n'+VEIL_GLSL+'}'});return m}
  // (the canvas laid where the map's is, at its pixels; the camera on the map's middle, a game px a px of the screen)
  place(){this.fit();const mid=MapCam.mid,o=this.aim(this.cam,mid.x,mid.y,depAt,1);this.P=o.P;this.sunAt(this.sun,o,1)}
  fit(){const s=this.cv.style,c=cv.style,k=World3D.pace.get('scale'),w=Math.round(cv.width*k),h=Math.round(cv.height*k);if(this.cv.width!==w||this.cv.height!==h)this.r.setSize(w,h,false);
    if(s.width!==c.width||s.height!==c.height||s.transform!==c.transform){s.width=c.width;s.height=c.height;s.transform=c.transform;s.transformOrigin=c.transformOrigin}
    s.left=cv.offsetLeft+'px';s.top=cv.offsetTop+'px'}
  // (camera C turned about the point (x, y) of a picture drawn as the 2D does it, Z game px a unit (dep: the ground row a point of it
  //  shows): the 2D map's middle, as high as it is drawn; P: where a point of that picture is on the screen, game px from its corner)
  // (turned, the map turns as a sheet of paper would (its px square, about that point); tilted, only what stands grows or shrinks
  //  (as tan of the own pitch over tan of the pitch): the camera itself stays north at its own pitch, so the ground and the water are
  //  drawn a game px a px at any turn or tilt (the owner, 2026-12-14: "The map textures such as ground, water, looks strench, please
  //  fix it": a real turn showed a game px 2 px across, as z = 2y, and a tilt up to 1.9 px tall))
  aim(C,x,y,dep,Z,vw=VW,vh=VH){const T=THREE,a=2000,p=WORLD3D.pitch,w=vw/2/Z,h=vh/2/Z;C.left=-w;C.right=w;C.top=h;C.bottom=-h;C.updateProjectionMatrix();
    const d=dep(x,y),fx=x,fy=(d-y)/C3,fz=2*d,M=this.turnM||(this.turnM=[new T.Matrix4(),new T.Matrix4()]);C.matrixAutoUpdate=false;
    C.matrix.makeRotationX(-p).setPosition(fx,fy+Math.sin(p)*a,fz+Math.cos(p)*a);
    M[0].makeTranslation(-fx,-fy,-fz).premultiply(M[1].makeScale(1,Math.tan(p)/Math.tan(this.pitch),.5)).premultiply(M[1].makeRotationY(-this.yaw)).premultiply(M[1].makeScale(1,1,2)).premultiply(M[1].makeTranslation(fx,fy,fz));
    C.matrix.premultiply(M[0].invert());C.updateMatrixWorld(true);const E=new THREE.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse).elements,hw=vw/2,hh=vh/2;
    return{fx,fy,fz,P:(x,y)=>{const d=dep(x,y),h=(d-y)/C3,z=2*d;return[hw*(E[0]*x+E[4]*h+E[8]*z+E[12]+1),hh*(1-(E[1]*x+E[5]*h+E[9]*z+E[13]))]}}}
  // (the sun over the point the camera turns about, its shadow over the view)
  sunAt(sun,o,Z,vw=VW,vh=VH){const W=WORLD3D.light.way;sun.position.set(o.fx+W[0],o.fy+W[1],o.fz+W[2]);sun.target.position.set(o.fx,o.fy,o.fz);
    const sc=sun.shadow.camera,r=Math.max(vw,vh)/Z*1.4;Object.assign(sc,{left:-r,right:r,top:r,bottom:-r,near:1,far:2000});sc.updateProjectionMatrix()}
  night(a){const L=WORLD3D.light;this.hemi.intensity=L.hemi-a*L.dusk[0];this.sun.intensity=L.sunI-a*L.dusk[1];this.hemi.color.setRGB(1-a*.72,.95-a*.55,.86-a*.1);this.light.setRGB(1-a*.66,1-a*.58,1-a*.3)}
  // (the map's point under a point of the screen (canvas game px): the camera's ray onto the ground)
  // (what the camera sees (WORLD3D.seen): the screen's corners on the ground laid flat and laid hi game px up (a thing that tall, or
  //  ground lifted that high, south of the view shows in it), each as its foot's row and as drawn (up by hi); their box in game px,
  //  grown by pad and snapped to snap px so it seldom changes size. null: no ground under the screen)
  seen(hi){const T=THREE,S=WORLD3D.seen,r=this.ray||(this.ray=new T.Raycaster()),q=new T.Vector3(),pl=new T.Plane(new T.Vector3(0,1,0),0),c=new T.Vector2();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const h of [0,hi]){pl.constant=-h/C3;for(const u of [-1,1])for(const v of [-1,1]){c.set(u,v);r.setFromCamera(c,this.cam);if(!r.ray.intersectPlane(pl,q))continue;
      x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.z/2-h);y1=Math.max(y1,q.z/2)}}
    if(!(x1>x0&&y1>y0))return null;const s=S.snap,f=v=>Math.floor(v/s)*s;x0=f(x0-S.pad);y0=f(y0-S.pad);x1=f(x1+S.pad)+s;y1=f(y1+S.pad)+s;return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
  // (the point of the 2D map under a point of the screen (canvas game px): the camera's ray onto the land (its chunks), else onto level
  //  ground; the ground's own point, as the 2D map's MapCam.at gives it (liftGround), not where it is drawn: the owner, 2026-12-14,
  //  "check pathfindings and camera on those hills and mountains": a tap on a 50 px rise had sent you 50 px north of it)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);
    const hit=r.intersectObjects(this.scene.children.filter(o=>o.userData.ground&&o.visible),false)[0],o=hit?hit.point:r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    return o?{x:o.x,y:o.z/2}:{x:MapCam.mid.x,y:MapCam.mid.y}}
  render(){this.r.render(this.scene,this.cam)}
}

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
  make(S){const T=THREE,V=this.V;for(const m of this.parts){this.scene.remove(m);if(m.userData.bld)dropMesh(m);else if(m.userData.own)m.geometry.dispose()}this.parts=[];this.modeled.clear();this.S=S;this.dk=-1;
    const c=this.cv=sceneCv(S),top=S.cvTop||0,W=S.W*TILE,H=S.H*TILE,st=2*WORLD3D.step,nx=Math.ceil(W/st),ny=Math.ceil(H/st),pos=new Float32Array((nx+1)*(ny+1)*3),uv=new Float32Array((nx+1)*(ny+1)*2),idx=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*st),y=Math.min(H,j*st),L=sceneLift(S,x,y),k=j*(nx+1)+i;pos.set([x,L/C3,2*y],k*3);uv.set([x/c.width,1-(y-L+top)/c.height],k*2)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(this.tex)this.tex.dispose();this.tex=V.tex(c);const ground=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial({map:this.tex}),this.U));ground.receiveShadow=true;ground.userData={ground:true,own:true};this.ground=ground;this.parts.push(ground);
    // (a cut corner's strips one instance of its corner's model at their mean lift, as Walls3D.make)
    const by=new Map(),band=new Map(),lift=q=>sceneLift(S,q.px+q.img.width/2,q.y);for(const q of S.props)if(q.mod&&q.mod.R&&!q.room&&q.part!=='crest'){const b=q.mod.band;
      if(b){if(band.has(b)){band.get(b).push(q);continue}band.set(b,[q])}const k=q.mod.own?b:q.mod.R;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
    const m=new T.Matrix4();for(const list of by.values()){const d=list[0].mod,M=this.walls.mod(d.R,!!d.band,d.own);if(!M)continue;const I=new T.InstancedMesh(M.geo,M.mat,list.length);I.castShadow=I.receiveShadow=true;
      list.forEach((q,i)=>{const L=q.mod.band?band.get(q.mod.band):[q];m.makeScale(2,2,2);m.setPosition(q.px-q.mod.dx,Math.round(L.reduce((s,p)=>s+lift(p),0)/L.length)/C3,2*(q.py-q.mod.dy));I.setMatrixAt(i,m);for(const p of L)this.modeled.add(p)});cullBy(I);this.parts.push(I)}
    // (its buildings, each its model where drawScene draws its picture (sceneBld), up by its land; a burnt one stays a picture)
    for(const b of S.blds){if(!b.pic||b.lot&&b.lot.st==='ruined')continue;const M=modelMesh(V,sceneBldModel(S,b),b.px,b.py,b.n,this.U);if(!M)continue;
      M.position.y=Math.round(sceneLift(S,b.px+b.pic.width/2,(b.y+b.h)*TILE-1))/C3;M.userData={bld:true};this.parts.push(M);this.modeled.add(b)}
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
    try{for(const o of sceneEnts(S,q=>!this.modeled.has(q))){if(o.bld&&this.modeled.has(o.bld))continue;const f=this.foot(S,o);t.begin(f.x,f.y-f.L);ctx=t.ctx;try{sceneEnt(S,o,race,now)}catch(e){}finally{ctx=was}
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
  base(){const L=fieldGroundLayer(),t=fieldTop(),b=fieldBot(),key=[L,BW,BH,t,b];if(this.key&&key.every((v,i)=>v===this.key[i]))return;this.key=key;
    const r=Math.min(2,WORLD3D.fieldTex/Math.max(BW,BH)),c=mkcv(Math.ceil(BW*r),Math.ceil(BH*r)),g=c.getContext('2d'),was=ctx;g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,0,0);
    CAM_WIDE={x:0,y:0,w:BW,h:BH,z:r};ctx=g;try{fieldBase();fieldEdges()}finally{ctx=was;CAM_WIDE=null}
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
    try{for(const o of battleEnts()){const n=NP.length;t.begin(o.x,o.y);ctx=t.ctx;try{drawFieldEnt(o)}catch(e){}finally{ctx=was}
      for(let i=n;i<NP.length;i++){const p=NP[i];p.x=q*Cz*(p.x/k-cx);p.y=q*Cz*(p.y/k-cy);p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}
      const b=t.box;if(!b||!t.ops.length)continue;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])continue;
      this.men.add({x:o.x,y:o.y,lift:0,box:b,ops:t.ops,sig:o.x+','+o.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')})}}
    finally{ctx=was}
    this.men.end()}
  // (the field's ground under a point of the screen, field px: the camera's ray onto it)
  at(p){const T=THREE,V=bview(),r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/V.w-1,1-2*p.y/V.h),this.cam);const h=new T.Vector3();return r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),h)?{x:h.x,y:h.z/2}:null}
}

/* The view's pace: the time between frames, smoothed (a gap over a quarter second, a pause, not counted); kept over budget for a
   while, a step down WORLD3D.pace's ladder (lv), never back up. get(k): that setting at the step it is on */
class Pace3D{
  constructor(){this.ms=0;this.t=0;this.over=0;this.lv=0;this.t0=0}
  tick(now){const d=now-this.t,P=WORLD3D.pace;this.t=now;if(!this.t0)this.t0=now;if(d<=0||d>250||now-this.t0<P.grace)return false;this.ms=this.ms?this.ms*.9+d*.1:d;
    if(this.ms<=P.budget||this.lv>=P.steps.length){this.over=0;return false}if((this.over+=d)<P.hold)return false;this.lv++;this.over=0;this.ms=0;return true}
  get(k){const P=WORLD3D.pace;let v=P.base[k];for(let i=0;i<this.lv;i++)if(k in P.steps[i])v=P.steps[i][k];return v}
}

/* The 3D view itself: off unless asked for; its library loaded once; then each frame, in the map's place (render.js frameDraw), the
   view made from the map as it is, under the veil; and on the map's own canvas, cleared, what the 2D map draws over its scene: the
   flyers, the marks on the men, the weather, the sky, the grid, the ways, names and marks (each call moved to where its point is in
   3D: over), and the minimap */
const World3D={
  state:WORLD3D.on?'wait':'off',V:null,tape:null,pace:new Pace3D(),
  // (a frame drawn: its pace kept; a step down taken: the suns' shadows as it says (the canvas's px: View3D fit))
  paced(){if(!this.pace.tick(performance.now()))return;const sh=this.pace.get('shadows');for(const o of [this.V,this.T3,this.F3])if(o&&o.sun)o.sun.castShadow=sh;console.info('3D view: pace step',this.pace.lv)},
  live(){return this.state==='ready'&&!MapCam.afar},
  // (the view the camera's buttons turn: the map, a walked town drawn in 3D, a fight on the map or off it drawn in 3D; all one camera
  //  (View3D yaw and pitch); the owner, 2026-12-14, of the buttons in the town and fights: "yes")
  turns(){if(!this.live())return false;const m=G.mode;
    return m==='world'||m==='scene'&&!!this.T3&&!this.townOff&&this.T3.S===G.scene||m==='battle'&&!!B&&(!!B.world||!!(this.F3&&this.F3.on))},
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
    toast(touch?'3D view: the camera buttons at the bottom left turn and tilt the map, as two fingers twisted or slid up and down do. Turned back to north, the names show.':'3D view: [ and ] turn the map, ; and \' tilt it, Home faces north (the names show), or drag with the middle button, or the camera buttons at the bottom left.')},
  // (let go near north at its own pitch: exactly there)
  snap(){const V=this.V,W=WORLD3D;if(V&&Math.abs(V.yaw)<W.snap&&Math.abs(V.pitch-W.pitch)<W.snap){V.yaw=0;V.pitch=W.pitch}},
  make(){const V=this.V=new View3D();this.tape=new Tape();this.tape.fades=true;this.otape=new Tape();this.ground=new Ground3D(V);this.lots=new Lots3D(V);this.walls=new Walls3D(V,V.veilU);this.flat=new Flat3D(V);this.veil=new Veil3D(V);this.known=new Known3D(V);
    this.still=new Sheet3D(V,'still');this.movers=new Sheet3D(V,'movers',{xray:true})},
  // (a step of the view by by rad, the keys' and the camera's buttons' (ui/hud.js ViewPad): turned left or right, from higher or
  //  lower, or north again at its own pitch; snapped to north when near it, unless still held)
  cam(k,by=WORLD3D.key,snap=true){const V=this.V,W=WORLD3D;if(!V)return;if(k==='left'||k==='right')V.yaw=clamp(V.yaw+(k==='right'?by:-by),-W.turn,W.turn);
    else if(k==='up'||k==='down')V.pitch=clamp(V.pitch+(k==='down'?-by:by),W.tilt[0],W.tilt[1]);else if(k==='north'){V.yaw=0;V.pitch=W.pitch}if(snap)this.snap()},
  // (turned with [ and ], tilted with ; and '; the middle button dragged turns and tilts; Home faces north again)
  keys(){const K={'[':'left',']':'right',';':'down',"'":'up',Home:'north'};addEventListener('keydown',e=>{if(!this.live()||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;
      if(!K[e.key])return;this.cam(K[e.key]);e.preventDefault()});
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
  town(S,cam,race,now){if(!this.live()||this.townOff)return false;this.paced();try{return(this.T3||(this.T3=new Town3D(this.V))).frame(S,cam,race,now)}catch(e){console.warn('3D view: town',e);this.townOff=true;return false}},
  // (a fight on a field of its own in 3D: its frame, or false (drawn in 2D): render.js drawBattle)
  field(V,Cz){if(!this.live()||this.fieldOff||!B||B.world){if(this.F3)this.F3.on=false;return false}this.paced();try{return(this.F3||(this.F3=new Field3D(this.V))).frame(V,Cz)}catch(e){console.warn('3D view: field',e);this.fieldOff=true;CAM_WIDE=null;if(this.F3)this.F3.on=false;return false}},
  // (in a fight in 3D, the field's ground under a point of the screen, and where a field point shows as the fight is drawn: the
  //  2D place moved as lay moves it (battle/camera.js toField, fromField; null else). While drawing under lay, the 2D place)
  fieldAt(p){if(!this.live()||!B||G.mode!=='battle')return null;if(B.world){const m=this.at(p),w=B.world;return m?{x:(m.x-w.x0)*w.scale,y:(m.y-w.y0)*w.scale}:null}return this.F3&&this.F3.on?this.F3.at(p):null},
  fieldTo(p){const P=!this.laying&&this.fightP();if(!P)return null;const c=bcam(),q=P((p.x-c.x)*c.z,(p.y-c.y)*c.z);return{x:q[0],y:q[1]}},
  // (where a mark drawn at (X, Y) of the fight's screen, u over its foot, shows in 3D (layUp): for what is clicked; null in 2D)
  shown(X,Y,u=0){const P=this.fightP();if(!P)return null;const q=P(X,Y+u);return{x:q[0],y:q[1]-u}},
  // (the screen's angle of what flies at field point (x, y), u over it, moving (vx, vy) over the ground and vz up, as the 3D fight
  //  shows it: a missile's picture turned to its flight; null in 2D, its own angle then)
  heading(x,y,u,vx,vy,vz){const T=this.laying&&ctx.__tape,P=T&&this.fightP();if(!P)return null;const m=T.m,d=8/(Math.hypot(vx,vy,vz)||1),
    S=(x,y,u)=>{const q=P(m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]);return[q[0],q[1]-u*m[3]]},a=S(x,y,u),b=S(x+vx*d,y+vy*d,u+vz*d);
    return Math.atan2(b[1]-a[1],b[0]-a[0])},
  fightP(){if(!this.live()||!B||G.mode!=='battle')return null;if(B.world)return(X,Y)=>this.V.P(X+G.cam.x,Y+G.cam.y);return this.F3&&this.F3.on?this.F3.P:null},
  tap(sx,sy){return this.live()&&this.T3&&G.scene&&this.T3.S===G.scene?this.T3.at({x:sx,y:sy}):null},
  // (north at the view's own pitch: the 2D map's labels and marks lie where the 3D map's things are)
  square(){return Math.abs(this.V.yaw)<.01&&Math.abs(this.V.pitch-WORLD3D.pitch)<.01},
  frame(){if(this.state==='wait')this.boot();if(!this.live())return false;this.hint();this.paced();
    const V=this.V,F=new WorldFrame(),cam=F.cam,M=WORLD3D.margin,x0=cam.x-M,y0=cam.y-M,x1=cam.x+VW+M,y1=cam.y+VH+M;V.place();
    // the painter kept at its work on the view and round it (WorldArt draw onto a pixel), then the ground, the buildings
    {const vw=VW,vh=VH;VW+=2*M;VH+=2*M;try{WorldArt.draw(this.ground.dot,{x:x0,y:y0})}catch(e){}finally{VW=vw;VH=vh}}
    this.ground.sync(x0,y0,x1,y1);this.lots.sync(x0,y0,x1,y1);this.walls.sync(x0,y0,x1,y1);
    // (what the camera sees of flat things, and of standing ones: WORLD3D.seen; else the margin's box)
    const all={x:x0,y:y0,w:x1-x0,h:y1-y0},fb=V.seen(WORLD3D.seen.flat)||all,sb=V.seen(WORLD3D.reach/WORLD3D.fine)||all;this.ground.rows(sb);
    // everyone (their lights and names queued as they draw), what lies flat and lives on the ground, then the fog and the night over it
    this.figures(F);this.flat.sync(F,fb);const a=this.veil.sync(F,sb);this.known.sync(F,sb);V.night(0);this.lots.night(a);V.render();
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
  lay(P){const g=ctx,t=this.ftape||(this.ftape=new Tape()),B0=g.getTransform();t.k=B0.a||1;t.begin(0,0);this.B0=B0;this.layP=typeof P==='function'?P:null;ctx=t.ctx;this.laying=true;return g},
  unlay(g){ctx=g;this.laying=false;this.play(this.ftape,this.B0,this.layP)},
  // (a tape put down on the canvas, each call moved by as far as its point has moved (P, screen game px both: the map's by default))
  play(t,B0,P){const g=ctx,s=B0.a||1,cx=G.cam.x,cy=G.cam.y,V=this.V;P=P||((X,Y)=>V.P(X+cx,Y+cy));
    let dx=0,dy=0,depth=0;g.save();
    try{for(const o of t.ops){const n=o[0];if(n==='='){try{g[o[1]]=o[2]}catch(e){}continue}if(n==='save'){g.save();depth++;continue}if(n==='restore'){if(depth>0){g.restore();depth--}continue}
      const m=o[2],L=o[3],p=Tape.anchor(n,o[1]);if(L&&L.still)dx=dy=0;else if(L&&L.P===P){dx=L.d[0];dy=L.d[1]}
      else if(p){const X=m[0]*p[0]+m[2]*p[1]+m[4],Y=m[1]*p[0]+m[3]*p[1]+m[5],u=L?L.u:0,q=P(X,Y+u);dx=q[0]-X;dy=q[1]-u-Y;if(L){L.d=[dx,dy];L.P=P}}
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
      const it={x:e.x,y:e.y,lift:L/C3,box:b,ops:t.ops,fade:t.fade,own:!!e.own&&!e.fight,sig:e.x+','+e.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(',')};(e.st?this.still:this.movers).add(it);n++};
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
