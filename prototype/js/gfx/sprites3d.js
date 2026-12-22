'use strict';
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
//  u in the units it is drawn in (a man's ring or a missile in the field's, a badge in the screen's): kept in the tape's. (x, y):
//  the mark's own point over its foot, where its first call is not there (health squares, their first one to the left: moved by
//  that one's foot they slid off the man as the camera turned))
let LAY_UP=null;
function layUp(u,fn,x,y){const was=LAY_UP,T=ctx.__tape,m=T&&T.m;LAY_UP={u:T?u*m[3]:u,d:null,p:T&&x!=null?[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]:null};try{fn()}finally{LAY_UP=was}}
// (what fn draws left where it is on the screen, over whatever 3D lies under it: what falls all over the view (snow, fireflies))
function layStill(fn){const was=LAY_UP;LAY_UP={still:true};try{fn()}finally{LAY_UP=was}}
// (what fn draws kept as one mark over the point of the map drawn at (x, y), its foot: in the 3D view moved together as far as that
//  point moves, so an arrow, a badge or a label stays over its thing and square to the screen however the camera is turned (the owner,
//  2026-12-15: "The ui navigator such as path quest encounter etc. is a bit off when in 3d": each call was moved as a point of the
//  ground, a mark 20 px over its goal as the ground 20 px north of it, off to one side once the view turned). In 2D just drawn)
function layAt(x,y,fn){layUp(0,fn,x,y)}
// (what fn draws thin over a figure standing in water: his body under it, the shade and the rings about him. The figures' cards draw
//  only what is over half solid (View3D standMat), so in the 3D view nearly all of it was lost (the owner, 2026-12-22: "make sure
//  water effect is draw correctly on character, I find sometime it not drawing on character"): kept apart on the tape (Tape washes)
//  and stood as a card of its own, blended (Sheet3D soft). back: behind him, else before him. In 2D just drawn)
function washed(fn,back=false){const T=ctx.__tape;if(T&&T.wash)T.wash(fn,back);else fn()}
/* A tape's sum: each call kept mixed in with what it was given and its transform, so two tapes that would draw the same picture have
   the same sum, and a sheet draws again only the pictures whose sums changed (Sheet3D; the owner's phone, 2026-12-18: of 17
   figures standing about one changed a frame, and the whole sheet was drawn and sent again for it). A number to a 1024th, a word
   by its letters (kept once read), a list by its parts, a thing (a picture, a gradient) by which thing it is. Each call's place
   is summed from the tape's first call's (Tape o): a picture moved whole by part of a px, as the camera moves under one
   standing, is the same picture on its sheet, which lays it from its own box's corner */
const TAPE_SUM={words:new Map(),things:new WeakMap(),n:0,most:4096};
function tapeMix(h,v){const t=typeof v;let x=0;
  if(t==='number')x=Math.round(v*1024)|0;
  else if(t==='string'){const W=TAPE_SUM.words;x=W.get(v);if(x===undefined){x=-2128831035;for(let i=0;i<v.length;i++)x=Math.imul(x^v.charCodeAt(i),16777619);if(W.size>=TAPE_SUM.most)W.clear();W.set(v,x)}}
  else if(t==='boolean')x=v?1:2;
  else if(Array.isArray(v)){for(let i=0;i<v.length;i++)h=tapeMix(h,v[i]);x=v.length}
  else if(v&&(t==='object'||t==='function')){const O=TAPE_SUM.things;x=O.get(v);if(x===undefined)O.set(v,x=++TAPE_SUM.n)}
  h=Math.imul(h^x,-1640531535);return h^h>>>15}
/* A canvas's context that draws as its own does and counts the calls that paint (PAINTS): none counted, nothing was drawn, so the
   picture under it is as it was and need not be sent to the graphics chip again (Flat3D). box: where they painted, the canvas's px
   [x0, y0, x1, y1] (a rectangle or a picture through the transform, a px wider; a path or a text: all of it), for sending only
   that part (Flat3D) */
const PAINTS=new Set(['fill','stroke','fillRect','strokeRect','clearRect','drawImage','fillText','strokeText','putImageData']);
class PaintCount{
  constructor(){const S=this;this.g=null;this.n=0;this.box=[0,0,0,0];this.fns={};
    this.ctx=new Proxy({},{get(o,k){const v=S.g[k];return typeof v==='function'?S.fns[k]||(S.fns[k]=PAINTS.has(k)?(...a)=>{S.n++;S.grow(k,a);return S.g[k](...a)}:(...a)=>S.g[k](...a)):v},set(o,k,v){S.g[k]=v;return true}})}
  on(g){this.g=g;this.n=0;const b=this.box;b[0]=b[1]=Infinity;b[2]=b[3]=-Infinity;return this.ctx}
  grow(k,a){const b=this.box;let x,y,w,h;
    if(k==='drawImage'){const n=a.length;if(n>=9){x=a[5];y=a[6];w=a[7];h=a[8]}else{x=a[1];y=a[2];w=n>=5?a[3]:a[0].width;h=n>=5?a[4]:a[0].height}}
    else if(k==='fillRect'||k==='clearRect'||k==='strokeRect'){x=a[0];y=a[1];w=a[2];h=a[3]}
    else{b[0]=b[1]=-Infinity;b[2]=b[3]=Infinity;return}
    const m=this.g.getTransform();
    for(let i=0;i<4;i++){const X=x+(i&1)*w,Y=y+(i>>1)*h,u=m.a*X+m.c*Y+m.e,v=m.b*X+m.d*Y+m.f;if(u-1<b[0])b[0]=u-1;if(v-1<b[1])b[1]=v-1;if(u+1>b[2])b[2]=u+1;if(v+1>b[3])b[3]=v+1}}
}
class Tape{
  constructor(){
    // (sh: a context of its own that keeps what is set and answers what is asked (a text's width), on a canvas of one px, in
    //  memory: nothing is drawn on it, and begin clears it for every entry of every frame; it was a canvas's 300 by 150)
    this.k=WORLD3D.fine;this.sh=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true});this.ops=[];this.m=[1,0,0,1,0,0];this.stack=[];this.box=null;this.path=null;this.fns={};this.own={};
    // (a call put in a call's place (render.js reduced, depth.js dbImage): kept on the tape's own, never drawn onto a sheet)
    const T=this;this.ctx=new Proxy(this.sh,{get(s,k){if(k==='canvas')return cv;if(k==='__tape')return T;if(k in T.own)return T.own[k];const v=s[k];return typeof v==='function'?T.fn(k):v},
      set(s,k,v){if(typeof v==='function'){if(v===T.fns[k])delete T.own[k];else T.own[k]=v;return true}s[k]=v;T.ops.push(['=',k,v]);T.h=tapeMix(tapeMix(T.h,k),v);return true},
      deleteProperty(s,k){delete T.own[k];return true},getOwnPropertyDescriptor(s,k){return k in T.own?{value:T.own[k],writable:true,configurable:true,enumerable:true}:undefined}})}
  begin(x,y){this.ops=[];this.h=0;this.o=null;this.marks=[];this.fade=1;this.m=[1,0,0,1,-x,-y];this.ox=x;this.oy=y;this.stack.length=0;this.box=null;this.path=null;this.own={};this.washes=null;this.sh.reset?.()}
  // (what fn draws kept apart from the entry's own calls, its own sum and box: washed. washes: [behind him, before him])
  wash(fn,back){const L=this.washes||(this.washes=[null,null]),i=back?0:1,w=L[i]||(L[i]={ops:[],h:0,o:null,box:null,marks:[]}),was={ops:this.ops,h:this.h,o:this.o,box:this.box,marks:this.marks};
    Object.assign(this,w);try{fn()}finally{L[i]={ops:this.ops,h:this.h,o:this.o,box:this.box,marks:this.marks};Object.assign(this,was);this.path=null}}
  // (a point under the transform, into the box)
  pt(x,y,r=0){const [a,b,c,d,e,f]=this.m,X=a*x+c*y+e,Y=b*x+d*y+f,s=r*Math.hypot(a,b);this.grow(X-s,Y-s,X+s,Y+s)}
  // (and into its mark's own box, drawn under layUp: marks, each mark's box, for a sheet whose pictures cast shadows (a mark none))
  grow(x0,y0,x1,y1){const B=this.box||(this.box=[x0,y0,x1,y1]),L=LAY_UP;if(x0<B[0])B[0]=x0;if(y0<B[1])B[1]=y0;if(x1>B[2])B[2]=x1;if(y1>B[3])B[3]=y1;
    if(L&&!L.still){const M=L.b;if(!M)this.marks.push(L.b=[x0,y0,x1,y1]);else{if(x0<M[0])M[0]=x0;if(y0<M[1])M[1]=y0;if(x1>M[2])M[2]=x1;if(y1>M[3])M[3]=y1}}}
  rectIn(x,y,w,h){this.pt(x,y);this.pt(x+w,y);this.pt(x,y+h);this.pt(x+w,y+h)}
  fn(k){return this.fns[k]||(this.fns[k]=(...a)=>this.call(k,a))}
  mul(a2,b2,c2,d2,e2,f2){const [a,b,c,d,e,f]=this.m;this.m=[a*a2+c*b2,b*a2+d*b2,a*c2+c*d2,b*c2+d*d2,a*e2+c*f2+e,b*e2+d*f2+f]}
  call(k,a){const s=this.sh;
    switch(k){
      case 'save':this.stack.push(this.m.slice());this.ops.push(['save']);this.h=tapeMix(this.h,k);return s.save();
      case 'restore':if(this.stack.length)this.m=this.stack.pop();this.ops.push(['restore']);this.h=tapeMix(this.h,k);return s.restore();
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
    const o=[k,a,this.m.slice()];if(LAY_UP)o.push(LAY_UP);this.ops.push(o);this.sum(k,a,o[2]);return k==='setLineDash'?s.setLineDash(...a):undefined}
  sum(k,a,m){const o=this.o||(this.o=m);let h=tapeMix(tapeMix(this.h,k),a);for(let i=0;i<4;i++)h=tapeMix(h,m[i]);this.h=tapeMix(tapeMix(h,m[4]-o[4]),m[5]-o[5])}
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

/* Pictures stood on their feet as cards upright and turned to the camera, as the props are (View3D standMat), one mesh of them on one texture,
   made again each pass (begin, put or card, end), its room grown as it needs: each card its anchor (a point of the 2D map as drawn,
   lifted: its ground row depAt's), its corners about it (game px across, under and over it) and its part of the texture */
class Cards3D{
  constructor(V,tex,sheet=null){this.V=V;this.tex=tex;this.sheet=sheet;this.cap=0;this.q=0;this.fresh=false;this.mesh=null}
  begin(){this.q=0;this.fresh=true}
  // (a card on the map's px (x, y), from x0 to x1 across, y0 to y1 up (game px); its texture's u0 to u1, v0 its bottom to v1 its top)
  card(x,y,x0,x1,y0,y1,u0,u1,v0,v1){const d=depAt(x,y);this.put(x,d-y,d,x0,x1,y0,y1,u0,u1,v0,v1)}
  put(ax,ay,az,x0,x1,y0,y1,u0,u1,v0,v1,z=0,fade=1){if(this.q>=this.cap)this.room(this.q+1);const q=this.q++,o=q*12,k=q*8,an=this.an.array,P=this.pos.array,U=this.uv.array;
    for(let j=0;j<12;j+=3){an[o+j]=ax;an[o+j+1]=ay;an[o+j+2]=az}
    if(this.fade){P[o+2]=P[o+5]=P[o+8]=P[o+11]=z;this.fade.array.fill(fade,q*4,q*4+4)}
    P[o]=x0;P[o+1]=y0;P[o+3]=x1;P[o+4]=y0;P[o+6]=x1;P[o+7]=y1;P[o+9]=x0;P[o+10]=y1;U[k]=u0;U[k+1]=v0;U[k+2]=u1;U[k+3]=v0;U[k+4]=u1;U[k+5]=v1;U[k+6]=u0;U[k+7]=v1}
  // Grow only when needed. Indices stay constant between resizes.
  room(n){
    const T=THREE,cap=Math.max(this.sheet?16:1024,2**Math.ceil(Math.log2(n)));
    const geo=new T.BufferGeometry(),idx=new Uint32Array(cap*6);
    for(let q=0;q<cap;q++){
      const i=q*6,v=q*4;
      idx[i]=idx[i+3]=v;idx[i+1]=v+1;idx[i+2]=idx[i+4]=v+2;idx[i+5]=v+3
    }
    geo.setIndex(new T.BufferAttribute(idx,1));
    const attr=(name,size,old)=>{
      const a=new T.BufferAttribute(new Float32Array(cap*size*4),size).setUsage(T.DynamicDrawUsage);
      if(old&&this.q)a.array.set(old.array);
      geo.setAttribute(name,a);return a
    };
    this.an=attr('anchor',3,this.an);this.pos=attr('position',3,this.pos);this.uv=attr('uv',2,this.uv);
    if(this.sheet)this.fade=attr('fade',1,this.fade);
    // (the ground under each, for its shadow: groundTilt)
    if(this.sheet?.cast)this.tilt=attr('tilt',3,this.tilt);
    // (its shadows' own geometry on the same corners: only the first nc quads of them drawn, those that cast one)
    const cg=this.sheet?.cast?new T.BufferGeometry().setIndex(geo.index):null;
    if(cg)for(const k in geo.attributes)cg.setAttribute(k,geo.attributes[k]);
    if(this.mesh){this.mesh.geometry.dispose();this.mesh.geometry=geo;if(this.cast){this.cast.geometry.dispose();this.cast.geometry=cg}}
    else{
      const V=this.V,o=this.sheet,mat=V.standMat(this.tex,o?.U,o?.light,!!o,o?.overlay||false,!!o?.soft);
      this.mesh=new T.Mesh(geo,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=o?.overlay?1.75:o?.soft?2.1:o?2:1;
      (o?.scene||V.scene).add(this.mesh);
      // (its pictures' shadows on the ground: the same quads laid flat, over the flat sheet and under the pictures)
      if(cg){this.cast=new T.Mesh(cg,V.castMat(this.tex,o.U,o.light));this.cast.frustumCulled=false;this.cast.renderOrder=1.5;(o.scene||V.scene).add(this.cast)}
    }
    this.cap=cap
  }
  end(on=true){
    if(!this.mesh)return;
    this.mesh.visible=on&&this.q>0;
    if(this.cast)this.cast.visible=this.mesh.visible&&World3D.shadows()&&WORLD3D.shade.men.on;
    if(!this.fresh)return;
    this.fresh=false;
    const g=this.mesh.geometry;
    g.setDrawRange(0,this.q*6);this.cast?.geometry.setDrawRange(0,Math.min(this.nc??this.q,this.q)*6);
    if(!this.q)return;
    for(const name in g.attributes){
      const a=g.attributes[name];
      a.clearUpdateRanges();a.addUpdateRange(0,this.q*4*a.itemSize);a.needsUpdate=true
    }
  }
}

/* Pictures packed into rows on one sheet, each in a slot a little over its size (WORLD3D.sheets slot), so one that grows or shrinks
   a px keeps its place. While the slots are the last frame's, only the pictures whose sig changed are drawn again, and only they
   are sent to the graphics chip (send); when a slot moves (one more, one gone, one a slot bigger, their order) the whole sheet is
   made again and sent, and every fresh ms while any of it changes: so a picture whose sig misses a change is not kept long */
class Sheet3D extends Cards3D{
  static bits=new Map();static spot=null;
  constructor(V,name,o={}){
    const c=mkcv(WORLD3D.sheet,256);
    super(V,V.tex(c),o);
    // Hidden party members use the same atlas and their own reusable depth pass; in a fight on the map, the foes too, in their own tint
    if(o.xray){this.xray=new Cards3D(V,this.tex,{...o,overlay:'own',cast:false});this.xfoe=new Cards3D(V,this.tex,{...o,overlay:'foe',cast:false})}
    this.name=name;this.K=o.K||WORLD3D.fine;this.cv=c;this.g=c.getContext('2d');this.items=[];this.slots=[];this.made=0
  }
  add(it){this.items.push(it)}
  // (what the tape kept apart for it (Tape washes), the last one added or the one given (a model's, with no card of its
  // own), each onto the soft sheet S at its foot: a hair behind it or before it)
  washes(S,t,K,it=this.items[this.items.length-1]){const i=this.items.length-1;t.washes.forEach((w,j)=>{const b=w&&w.box;if(!b||!w.ops.length)return;b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);
    if(b[2]>b[0]&&b[3]>b[1])S.add({x:it.x,y:it.y,lift:it.lift,box:b,ops:w.ops,fade:it.fade,sig:w.h+','+w.ops.length,z:i*.02+(j?.01:-.01)})})}
  end(){const K=this.K,W=this.cv.width,its=this.items,Q=WORLD3D.sheets,q=Q.slot,was=this.slots,S=[],g=this.g,now=performance.now();let x=1,y=1,row=0;
    for(const it of its){const [x0,y0,x1,y1]=it.box,w=Math.ceil((x1-x0)*K)+2,h=Math.ceil((y1-y0)*K)+2,a=Math.ceil(w/q)*q,b=Math.ceil(h/q)*q;if(x+a>W){x=1;y+=row+1;row=0}if(a>W){S.push(null);continue}
      it.sx=x;it.sy=y;it.sw=w;it.sh=h;S.push({x,y,w:a,h:b,sig:it.sig});x+=a+1;row=Math.max(row,b)}
    const H=Math.min(4096,Math.max(64,1<<Math.ceil(Math.log2(y+row+2)))),on=i=>S[i]&&S[i].y+S[i].h<=H,
      kept=H===this.cv.height&&was.length===S.length&&S.every((s,i)=>{const o=was[i];return s?!!o&&o.x===s.x&&o.y===s.y&&o.w===s.w&&o.h===s.h:!o}),
      dirty=kept?S.map((s,i)=>i).filter(i=>on(i)&&S[i].sig!==was[i].sig):null,
      draw=it=>{g.save();g.beginPath();g.rect(it.sx,it.sy,it.sw,it.sh);g.clip();
        try{Tape.play(g,it.ops,it.sx+1-it.box[0]*K,it.sy+1-it.box[1]*K,K);if(this.sheet.cast&&it.marks?.length)this.unmark(g,it,K)}catch(e){}g.restore();g.imageSmoothingEnabled=false};
    this.slots=S;
    if(!kept||dirty.length&&now-this.made>=Q.fresh){this.made=now;if(this.cv.height!==H){this.cv.height=H;this.tex.dispose()}g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
      for(let i=0;i<its.length;i++)if(on(i))draw(its[i]);
      this.tex.needsUpdate=true}
    else if(dirty.length){let area=0;g.imageSmoothingEnabled=false;
      for(const i of dirty){const s=S[i];g.setTransform(1,0,0,1,0,0);g.clearRect(s.x,s.y,s.w,s.h);draw(its[i]);area+=s.w*s.h}
      if(!this.send(dirty.map(i=>S[i]),area,W,H))this.tex.needsUpdate=true}
    this.begin();this.xray?.begin();this.xfoe?.begin();
    if(its.length>this.cap)this.room(its.length);
    // (those that cast a shadow first: a picture that reaches its foot (a man, a beast, a banner on its pole); one over it does
    //  not (a flag or a fire on a building laid as a model, a thing in the air: its shadow would lie apart from it); nor does a
    //  small one, under shade.men.small px a side (the owner, 2026-12-16: "No need a shadow on small creatures like butter fly.
    //  Shadow is flickering": a butterfly bobs 1.5 to 4.5 px over its foot, across foot, so its shadow came and went))
    const foot=WORLD3D.shade.men.foot,small=WORLD3D.shade.men.small*WORLD3D.fine/K;
    for(const cast of [true,false]){
      for(let i=0;i<its.length;i++){
        const it=its[i];if(!on(i)||(-it.box[3]<=foot&&Math.max(it.box[2]-it.box[0],it.box[3]-it.box[1])>=small)!==cast)continue;
        this.quad(this,it,i,W,H);
        if(it.own&&this.xray)this.quad(this.xray,it,this.xray.q,W,H);else if(it.foe&&this.xfoe)this.quad(this.xfoe,it,this.xfoe.q,W,H)
      }
      if(cast)this.nc=this.q
    }
    its.length=0;super.end();this.xray?.end();this.xfoe?.end()
  }
  // (the slots drawn again sent each on its own: copied to a sheet of its size, then into the texture (flipped: its rows from the
  //  foot), as the flat sheet's part is (Flat3D part). false: they are more than WORLD3D.sheets most, or over its part of the
  //  sheet, or the view has no renderer: the sheet is sent whole)
  send(L,area,W,H){const r=this.V.r,Q=WORLD3D.sheets,B=Sheet3D.bits;if(!r||!r.copyTextureToTexture||L.length>Q.most||area>Q.part*W*H)return false;const P=Sheet3D.spot||(Sheet3D.spot=new THREE.Vector2());
    for(const s of L){const k=s.w+'x'+s.h;let b=B.get(k);if(!b){if(B.size>=Q.sizes)B.clear();const cv=mkcv(s.w,s.h);B.set(k,b={cv,g:cv.getContext('2d'),tex:new THREE.Texture(cv)})}
      b.g.clearRect(0,0,s.w,s.h);b.g.drawImage(this.cv,s.x,s.y,s.w,s.h,0,0,s.w,s.h);r.copyTextureToTexture(P.set(s.x,H-s.y-s.h),b.tex,this.tex)}
    return true}
  // (an item's marks (a badge, a bar, a ring: Tape marks) made a little less than solid on the sheet: still drawn whole by the
  //  cards, but laying no shadow (View3D castMat reads only what is solid))
  unmark(g,it,K){const fx=it.sx+1-it.box[0]*K,fy=it.sy+1-it.box[1]*K;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.shadowColor='transparent';g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,'+(1-WORLD3D.shade.men.mark)+')';
    for(const b of it.marks)g.fillRect(K*b[0]+fx-1,K*b[1]+fy-1,K*(b[2]-b[0])+2,K*(b[3]-b[1])+2)}
  quad(cards,it,i,W,H){
    const [x0,y0,x1,y1]=it.box,u=it.sx+1,v=it.sy+1,K=this.K;
    cards.put(it.x,it.lift||0,it.y,x0,x1,-y1,-y0,u/W,(u+(x1-x0)*K)/W,1-(v+(y1-y0)*K)/H,1-v/H,it.z??i*.02,it.fade??1);
    if(cards.tilt){const g=it.tilt,a=cards.tilt.array,o=(cards.q-1)*12;for(let j=0;j<12;j+=3){a[o+j]=g?g[0]:0;a[o+j+1]=g?g[1]:0;a[o+j+2]=g?g[2]:0}}
  }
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
    if(A[i]!==A[i]){const x=Gr.X[k]/r,y=Gr.Y[k]/r,d=depAt(x,y);A[i]=x;A[i+1]=d-y;A[i+2]=d}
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
   plants row by row, a card for each stretch of a row on the row's foot, leaning as the wind leans them (CropWind); the loose props and trees in solid batches;
   a dressing's standing part (garden rows, a hedge, a bench) in bands across it, each on its own bottom row. Flat on the sheet they lay like rugs, turned or tilted (the
   owner, 2026-12-14) */
class Stand3D extends Cards3D{
  constructor(V){const A=new Atlas3D(WORLD3D.stand.atlas);super(V,V.tex(A.cv));this.at=A;this.trees=new Trees3D(V);this.market=new Market3D(V);this.grain=new Grain3D(V)}
  begin(){if(this.at.full)this.at.clear();this.market.begin();this.grain.begin();this.trees.begin();super.begin()}
  end(on){this.market.end();this.grain.end();this.trees.end();if(this.at.dirty){this.at.dirty=false;this.tex.needsUpdate=true}super.end(on)}
  // (a part sx, sy, w x h of the picture placed at r on the sheet, its foot (fx, fy): picture fine px, z a game px; the picture's
  //  corner at the map's (X, Y))
  part(r,sx,sy,w,h,fx,fy,X,Y,z){const A=this.at.cv,W=A.width,H=A.height;
    this.card(X+fx/z,Y+fy/z,(sx-fx)/z,(sx+w-fx)/z,(fy-sy-h)/z,(fy-sy)/z,(r.x+sx)/W,(r.x+sx+w)/W,1-(r.y+sy+h)/H,1-(r.y+sy)/H)}
  // (an estate's picture s at the map's (X, Y): its crops and the things standing in its fields)
  estate(s,X,Y){const z=s.z,W=WORLD3D.stand.cut,near=MapCam.band()==='street';
    for(const p of s.crops||[]){
      if(near&&this.grain.plot(p))continue;
      const P=PX.CROP_PLANTS[p.kind],f=p.fine,N=TILE*f,lean=CropWind.leanOf(p);if(!P)continue;
      const r=this.at.get(p,lean+2,N,N,g=>{const sp=CropWind.sprite(p,lean);g.clip(CropWind.mask(p));g.drawImage(sp,0,0)});if(!r)continue;
      // (a row's plants stand on its foot (PX.worldCropFine: rows R fine px apart from off); a row from the plot below reaching in
      //  stands on its own foot under it)
      const R=P.row,off=(((p.variant|0)%4+4)%4>>1)*3,x0=X+p.tx*TILE-s.x,y0=Y+p.ty*TILE-s.y;
      for(let b=-1;b*R+off<N;b++){const F=b*R+off+R-1,ya=Math.max(0,F-R+1),yb=Math.min(N-1,F);if(ya>yb)continue;for(let x=0;x<N;x+=W)this.part(r,x,ya,Math.min(W,N-x),yb-ya+1,x+W/2,F+1,x0,y0,f)}}
    if(s.quarry)for(const p of s.quarry)HarvestModel3D.quarry(this.market,p);
    if(s.pens)for(const edge of s.pens)this.market.fences.run(...edge,.8,up3);
    for(const t of s.things||[]){const S=t.S,n=S.width;
      if(S.bundle){
        const x=s.x+t.x/z,y=s.y+(t.y+1)/z,seed=Math.floor(hs(x*z,y*z,32)*65536);
        this.market.place(S.bundle,x,up3(x,y),y,seed,1.32/z,seed%8);
        continue
      }
      if(S.tree){
        const x=X+t.x/z,y=Y+(t.y+1)/z,d=depAt(x,y);
        this.trees.add(S.tree,x,d,d-y,(n-2)/z);
        continue
      }
      const r=this.at.get(S,0,n,n,g=>g.drawImage(thingPic(S),0,0));if(r)this.part(r,0,0,n,n,S.ax,S.ay+1,X+(t.x-S.ax)/z,Y+(t.y-S.ay)/z,z)}}
  // (a dressing's standing part up, w game px wide, at the map's (X, Y): in bands of WORLD3D.stand.cut fine px, each cell with
  //  anything in it on its own bottom row, each cell its own place on the sheet)
  banded(up,X,Y,w){const z=up.width/w,C=WORLD3D.stand.cut,cells=up.cells||(up.cells=standCells(up,C));
    for(let i=0;i<cells.length;i+=2){const cx=cells[i],cy=cells[i+1],r=this.at.get(up,i>>1,C,C,g=>g.drawImage(up,-cx,-cy));if(r)this.part(r,0,0,C,C,C/2,C,X+cx/z,Y+cy/z,z)}}
}
// (the cells c x c of a picture with anything that stands in them (alpha over half): their corners, x, y pairs)
function standCells(cv,c){const W=cv.width,H=cv.height,D=cv.getContext('2d').getImageData(0,0,W,H).data,o=[];
  for(let y=0;y<H;y+=c)for(let x=0;x<W;x+=c){let on=false;for(let j=y;j<Math.min(H,y+c)&&!on;j++)for(let i=x;i<Math.min(W,x+c);i++)if(D[(j*W+i)*4+3]>127){on=true;break}if(on)o.push(x,y)}return o}
// (what stands in a field (PX.worldCropThingFine: a its mask, 1 its px, 2 its rim), as a picture once: its own px, no line round it
//  (the rim was drawn in ink; the owner, 2026-12-15: "check bush or vegetable sprite that has outer line? It should not have that"))
function thingPic(S){if(S.cv3)return S.cv3;const N=S.width,c=mkcv(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),D=im.data;
  for(let i=0;i<N*N;i++)if(S.a[i]===1)D.set([S.rgb[i*3],S.rgb[i*3+1],S.rgb[i*3+2],255],i*4);g.putImageData(im,0,0);return S.cv3=c}
