'use strict';
/* ---------- the 2D view's figures as pictures taken of the 3D models (doc/SPRITE_CAPTURE_DESIGN.md; the owner, 2026-12-23: "For 2d,
   why dont we just capture 3d models and turn into 2d?", "we can just use everything in 3d and captured in 2d"). One small hidden
   renderer (BakeView) draws models onto a sheet of cells, a few a frame; each cell is cut to its figure, rimmed in ink and kept as
   a canvas the 2D painters draw (BakeCache, bounded). The people and the beasts come through the 3D view's own code (BakeUnits: a
   Units3D that notes what it is asked to put), so a marcher, a rider or a man in a fight stands, walks and strikes as his model
   does. Until his picture is made his sprite is drawn; with the switch off, no WebGL 2 or no library, always. Looks only: nothing
   of the game reads a picture. Later waves (buildings, sites, props, trees) stand their models in the same scene ---------- */
/* SPRITE_BAKE, the one table.
   on: the switch (off as shipped: see the design doc's "Whether it is on"; the page's address can say for one visit, ?bake=1 or
     ?bake=0); test: on in a test run too (off there unless a suite sets it: the suites read the sprites).
   small: under that many of the screen's px a figure px (a field seen whole, the map zoomed far out) the sprite is drawn: a
     model's picture 16 px tall is a blur beside a sprite drawn for that size (0: pictures at any size).
   res: capture px a figure px (a figure px is a sprite's: half a game px on the map); size: figure px a px of the model (a man's
     model is 16.6 tall and shows taller for the camera's pitch: at .88 he is his sprite's 16).
   field: a cell's reach, figure px [across, up], foot: its foot that far over the cell's bottom; grid: the cells of a sheet
     [across, up], so that many figures a shot. A figure that runs out of its cell (a dragon) is taken again over four.
   pitch: how far the camera looks down (rad; low, so his face shows and not the crown of his head): heights are kept a px a px, depth shows tan pitch px a px; sole: the model's ground
     that far under the figure's foot point (figure px), where a sprite's own feet are.
   facings: the ways a figure can face, evenly round from east; mirror: one facing west is its eastern twin flipped, as the sprites
     are; turn: one facing due east or west is drawn turned that far toward you (rad): side on, a man is a sliver.
   frames: how many pictures of a stance are taken, by its clip (rig3d.js RIG_CLIPS, beastrig3d.js BEAST_CLIPS: fewer than the
     models play), other: any clip not named; under: his legs' under arms that do something else (a blow struck walking: each pair
     is a picture); lean: a lean's step (rad; 0: no one leans, a picture fewer for each).
   fight: in a fight, where the pictures are many (every stance of legs under every blow, five ways round): on (false: a fight's
     figures stay sprites), fewer frames of these clips, and looks: the men of a kind shown (2: two heads of hair and skins a
     kind, not six; 0: each his own).
   bold: people's bodies for these pictures only (the owner, 2026-12-24: "Fix people": a model's true limbs are slivers at 16 px;
     the 3D view keeps its own): leg, body, head, arm and what he holds (gear), each that many times his build [across, up, deep]
     (rig3d.js rigBold; a troll as he is), haft: a pole's thickness besides (a px of the sheet at least, or it breaks up), eyes:
     [how high on his head, wide, tall, from its middle]. rich: the colours' strength (1: the models' own). crease: where a
     part lies behind another by more than that (model px) its edge is shaded to that share: an arm off his trunk, his legs apart.
   light: sun, where it stands [east, up, south] (none east or west of him: the mirror); dark, bright: the share of his colour
     turned from it and to it, in tones steps between (0: smooth). ink: the rim's colour and strength [r, g, b, a, a picture at
     half its px's] (0: none; full, a small one's legs close up).
   ms: the bake's time a frame at most, least: in a frame with none to spare; batch: the figures a shot at most, gather: frames the
     first waiting waits for more to share its shot (none, while a figure has no picture at all); late: frames a shot's px are
     awaited before they are waited for.
   cap: the pictures kept, mb: and their size at most (the longest undrawn go first); wait: frames a picture asked for and not
     since is still made; near: while a picture is not made yet, the nearest of his made ones stands in (false: his sprite).
   store: the models' own rows (unit3d.js UnitStore) */
const SPRITE_BAKE={on:false,test:false,small:.95,res:2,size:.88,field:[96,64],foot:18,grid:[4,4],pitch:.3,sole:.5,facings:8,mirror:true,turn:.6,
  frames:{idle:4,guard:4,walk:8,run:6,march:8,climb:8,down:8,cliff:4,trot:6,seat:8,stun:3,graze:4,rest:2,fly:6,flyfire:6,atk:6,hit:6,reel:3,fall:6},other:4,under:2,lean:0,
  fight:{on:true,walk:4,run:4,trot:4,seat:4,march:4,atk:4,looks:2},
  light:{sun:[0,.8,.6],dark:.5,bright:.95,tones:3},ink:[22,18,16,.9,.5],
  bold:{leg:[1.28,.94,1.25],body:[1.16,1,1.4],head:[1.3,1.24,1.3],arm:[1.3,1,1.3],gear:[1.3,1,1.15],haft:1.25,eyes:[14.5,.4,.62,.48]},rich:1.2,crease:[1.5,.7],
  ms:3,least:1,batch:16,gather:4,late:30,cap:3000,mb:16,wait:240,near:true,store:{bodies:320,stances:256}};

/* the 3D library, fetched once whoever asks first: the 3D view (world3d.js boot) or the captures. ok, fail: called once it is
   there, or is not */
const Lib3D={
  state:'none',q:[],
  load(ok,fail){
    if(window.THREE){this.state='ready';if(ok)ok();return}
    if(this.state==='failed'){if(fail)fail();return}
    this.q.push([ok,fail]);if(this.state==='loading')return;this.state='loading';
    const s=document.createElement('script'),done=i=>{this.state=i?'failed':'ready';for(const f of this.q.splice(0))if(f[i])f[i]()};
    s.src=WORLD3D.lib;s.onload=()=>done(0);s.onerror=()=>done(1);document.head.appendChild(s)
  }
};

/* the camera and its sheet: a renderer of its own on a canvas never shown, a scene, a camera looking north and down (pitch) that
   keeps heights a px a px, and a sheet of cells drawn into and read back. A cell's foot is at (cell x, cell y) of the scene: what
   is to be taken stands there. Buildings and trees are taken on the same sheet (stillbake.js): shot(jobs) asks each job to stand
   (job.stand(view, x, y), false: it cannot now) and hands it its picture (job.done(pic)) */
class BakeView{
  constructor(){
    const T=THREE,Q=SPRITE_BAKE,r=this.res=Q.res,[fw,fh]=Q.field,[cols,rows]=Q.grid;
    Object.assign(this,{fw,fh,cols,rows,cw:fw*r,ch:fh*r,W:fw*r*cols,H:fh*r*rows,tan:Math.tan(Q.pitch),u:Q.size,lost:false,shots:0});
    const cv=this.cv=document.createElement('canvas');cv.width=cv.height=1;
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});
    this.r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:true,stencil:false,powerPreference:'low-power'});
    if(!this.r.capabilities.isWebGL2||!this.r.capabilities.vertexTextures)throw Error('no WebGL 2');
    this.r.setClearColor(0,0);this.scene=new T.Scene();
    this.rt=new T.WebGLRenderTarget(this.W,this.H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
    this.px=new Uint8Array(this.W*this.H*4);
    // (the shot whose px are awaited, the chip's buffer they are read into and its word that they are there: shot, take)
    this.gl=this.r.getContext();this.pbo=null;this.sync=null;this.held=null;
    // (heights a px a px: the camera's own height shrunk by cos pitch; the sheet's middle over the bottom row's feet)
    // (the scene in the models' own px, u figure px each)
    const u=this.u,c=Math.cos(Q.pitch),s=Math.sin(Q.pitch),my=(rows*fh/2-Q.foot)/u,cam=this.cam=new T.OrthographicCamera(-cols*fw/2/u,cols*fw/2/u,rows*fh/2*c/u,-rows*fh/2*c/u,1,2000);
    cam.position.set(0,my+s*1000,c*1000);cam.lookAt(0,my,0);cam.updateMatrixWorld(true);
    // (what the models' own code reads of a view: unit3d.js)
    this.rise=1;this.flip={value:1};this.veilU=null
  }
  // (cell i's foot in the scene)
  cellX(i){return (i%this.cols-(this.cols-1)/2)*this.fw/this.u}
  cellY(i){return Math.floor(i/this.cols)*this.fh/this.u}
  /* the jobs taken, a sheet's cells at most: each stands at its cell's foot and the sheet is drawn, its px asked of the chip into a
     buffer of its own and not waited for (a frame that waits for the chip stalls on all it has still to draw): take hands each job
     its picture once they are there (null: nothing of it showed, or it could not stand). wide: the one job alone, over two cells
     by two (a figure too big for a cell). before, after: the scene readied and cleared. How many stood */
  shot(jobs,wide,before,after){
    const N=wide?1:Math.min(jobs.length,this.cols*this.rows),n=wide?2:1,on=[];
    for(let i=0;i<jobs.length;i++){const j=jobs[i];if(i<N&&j.stand(this,this.cellX(i)+(n-1)*this.fw/2/this.u,this.cellY(i)))on.push(i);else j.done(null)}
    if(!on.length)return 0;
    this.expose(this.scene,this.cam,wide?2*this.ch:(Math.floor(on[on.length-1]/this.cols)+1)*this.ch,
      on.map(i=>({j:jobs[i],x:i%this.cols*this.cw,y:Math.floor(i/this.cols)*this.ch,w:this.cw*n,h:this.ch*n})),before,after);return on.length
  }
  /* a scene drawn on the sheet as cam sees it, its lowest h px of rows read back (read); cells: whose px lie where (j its job; x, y
     its box's lower left px, w, h its size), each cut by its job (cut(px, the sheet's width, cell)) or as a figure is (cut below) */
  expose(scene,cam,h,cells,before,after){
    const r=this.r;
    if(before)before();r.setRenderTarget(this.rt);r.clear();r.render(scene,cam);this.read(h,cells);if(after)after()
  }
  /* cells drawn one at a time, each in its own box of the sheet and by its own job (job.draw(renderer): a scene and a camera of
     its own; a portrait, gfx/busts.js), nothing of one in another's box; then read back as a shot is */
  each(cells,h){
    const r=this.r,t=this.rt;r.setRenderTarget(t);r.clear();t.scissorTest=true;
    try{for(const c of cells){t.viewport.set(c.x,c.y,c.w,c.h);t.scissor.set(c.x,c.y,c.w,c.h);r.setRenderTarget(t);c.j.draw(r)}}
    finally{t.scissorTest=false;t.viewport.set(0,0,this.W,this.H);t.scissor.set(0,0,this.W,this.H)}
    r.setRenderTarget(t);this.read(h,cells)
  }
  // (the sheet as it is drawn now, its lowest h px of rows asked of the chip and held till they are there: take)
  read(h,cells){
    const r=this.r,gl=this.gl;
    // (a buffer of its own each shot: one written again before the browser's copy of it was read is copied for nothing, and it says so)
    this.pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,this.pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,this.W*h*4,gl.STREAM_READ);
    gl.readPixels(0,0,this.W,h,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    this.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();r.setRenderTarget(null);
    this.shots++;this.held={cells,h,i:0,read:false,age:0}
  }
  /* the held shot's px read once the chip has them (late frames on, or now: waited for), then its cells cut and handed over while
     the clock says so, one a call at least: true, nothing is held any more */
  take(until,now=false){
    const H=this.held;if(!H)return true;const gl=this.gl;
    if(!H.read){
      if(gl.clientWaitSync(this.sync,0,0)===gl.TIMEOUT_EXPIRED&&!now&&++H.age<SPRITE_BAKE.late)return false;
      gl.deleteSync(this.sync);this.sync=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,this.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,this.px,0,this.W*H.h*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteBuffer(this.pbo);this.pbo=null;H.read=true
    }
    for(let first=true;H.i<H.cells.length;first=false){
      if(!first&&performance.now()>=until)return false;
      const c=H.cells[H.i++];c.j.done(c.j.cut?c.j.cut(this.px,this.W,c):this.cut(c.x,c.y,c.w,c.h))
    }
    this.held=null;return true
  }
  /* a cell's figure cut out of the sheet (its px read bottom row first): the canvas of its own px, rimmed in ink; ax, ay: its foot
     in it (px from its corner), res: its px a figure px, edge: it ran out of its cell. null: an empty cell */
  cut(x,y,w,h){
    const D=this.px,W=this.W,Q=SPRITE_BAKE;let x0=w,x1=-1,y0=h,y1=-1;
    for(let j=0;j<h;j++){const o=((y+j)*W+x)*4+3;for(let i=0;i<w;i++)if(D[o+i*4]){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
    if(x1<0)return null;
    const pw=x1-x0+3,ph=y1-y0+3,pic=mkc(pw,ph,g=>{
      const im=g.createImageData(pw,ph),P=im.data,row=W*4,near=Q.crease[0]*BAKE_DEEP,dim=Q.crease[1],at=(i,j)=>((y+y1-j)*W+x+x0+i)*4;
      for(let j=0;j<ph-2;j++)for(let i=0;i<pw-2;i++){const s=at(i,j);if(!D[s+3])continue;const d=((j+1)*pw+i+1)*4;const a=D[s+3]+near,u=D[s-1]>a||D[s+7]>a||D[s-row+3]>a||D[s+row+3]>a?dim:1;P[d]=D[s]*u;P[d+1]=D[s+1]*u;P[d+2]=D[s+2]*u;P[d+3]=255}
      bakeRim(P,pw,ph);
      g.putImageData(im,0,0)});
    pic.ax=w/2-x0+1;pic.ay=y1+2-Q.foot*this.res;pic.res=this.res;pic.edge=x0<=0||y0<=0||x1>=w-1||y1>=h-1;return pic
  }
  dispose(){try{if(this.held)for(const c of this.held.cells.slice(this.held.i))c.j.done(null);this.held=null;if(this.sync)this.gl.deleteSync(this.sync);if(this.pbo)this.gl.deleteBuffer(this.pbo);this.rt.dispose();this.r.dispose();this.r.forceContextLoss?.()}catch(e){}}
}

/* a picture at half its px, for a view zoomed out (pic.low, made when first asked for): each px the colour most of its four have
   (never a blend: a small figure stays in its own few colours), there where two of them are his; then rimmed again, as it was;
   its foot kept on a whole px */
function bakeLow(pic){
  if(pic.low)return pic.low;
  const w=pic.width,h=pic.height,sx=Math.round(pic.ax)&1,sy=Math.round(pic.ay)&1,W=((w+sx+1)>>1)+2,H=((h+sy+1)>>1)+2,S=pic.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,q=[0,0,0,0];
  const c=mkc(W,H,g=>{const im=g.createImageData(W,H),P=im.data;
    for(let Y=0;Y<H-2;Y++)for(let X=0;X<W-2;X++){let n=0;
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=X*2-sx+i,y=Y*2-sy+j;if(x<0||y<0||x>=w||y>=h)continue;const s=(y*w+x)*4;if(S[s+3]===255)q[n++]=s}
      if(n<2)continue;let best=q[0],most=0;
      for(let a=0;a<n&&most<2;a++){let m=0;for(let b=0;b<n;b++)if(S[q[a]]===S[q[b]]&&S[q[a]+1]===S[q[b]+1]&&S[q[a]+2]===S[q[b]+2])m++;if(m>most){most=m;best=q[a]}}
      const d=((Y+1)*W+X+1)*4;P[d]=S[best];P[d+1]=S[best+1];P[d+2]=S[best+2];P[d+3]=255}
    bakeRim(P,W,H,true);g.putImageData(im,0,0)});
  c.ax=(Math.round(pic.ax)+sx)/2+1;c.ay=(Math.round(pic.ay)+sy)/2+1;c.res=pic.res/2;return pic.low=c
}
// (the ink rim: every empty px of P (W by H, rgba) beside one of the figure's)
function bakeRim(P,W,H,low=false){
  const ink=SPRITE_BAKE.ink,a=Math.round(ink[low?4:3]*255),rim=[];if(a<=0)return;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=(j*W+i)*4;if(P[d+3])continue;if(i>0&&P[d-1]||i<W-1&&P[d+7]||j>0&&P[d-W*4+3]||j<H-1&&P[d+W*4+3])rim.push(d)}
  for(const d of rim){P[d]=ink[0];P[d+1]=ink[1];P[d+2]=ink[2];P[d+3]=a}
}

/* the pictures kept: by key, each with the frame it was last drawn in; past cap of them or mb of their px the longest undrawn go.
   A picture belongs to a set (a look in a stance and a facing: its frames) and to a look, so one not made yet can be stood in for
   by the nearest made of its set, else by the last drawn of its look that faces so, else of its look (SPRITE_BAKE.near) */
class BakeCache{
  constructor(){this.pics=new Map();this.sets=new Map();this.looks=new Map();this.bytes=0;this.made=0;this.dropped=0}
  // (face: the look and its facing, look+'/'+facing: the last drawn so is the one that stands in for its other stances)
  get(key,frame){const e=this.pics.get(key);if(e){e.at=frame;this.looks.set(e.face,e)}return e}
  add(key,set,look,face,f,pic,frame){
    const e={key,set,look,face,f,pic,at:frame,dead:false};this.pics.set(key,e);this.bytes+=pic.width*pic.height*4;this.made++;
    let s=this.sets.get(set);if(!s)this.sets.set(set,s=[]);s.push(e);if(!this.looks.get(look))this.looks.set(look,e);if(!this.looks.get(face))this.looks.set(face,e);
    const Q=SPRITE_BAKE;if(this.pics.size>Q.cap||this.bytes>Q.mb*1048576)this.trim(frame);return e
  }
  // (the nearest made of a set to frames f: [legs, arms, lean])
  nearest(set,f,frame){
    const s=this.sets.get(set);if(!s)return null;let best=null,bd=1e9;
    for(const e of s){const d=Math.abs(e.f[0]-f[0])+Math.abs(e.f[1]-f[1])+Math.abs(e.f[2]-f[2])*3;if(d<bd){bd=d;best=e}}
    if(best)best.at=frame;return best
  }
  last(look,face,frame){let e=this.looks.get(face);if(!e||e.dead)e=this.looks.get(look);if(!e||e.dead)return null;e.at=frame;return e}
  // (the oldest eighth dropped, never one drawn this frame)
  trim(frame){
    const old=[...this.pics.values()].filter(e=>e.at<frame).sort((a,b)=>a.at-b.at),Q=SPRITE_BAKE;let n=Math.max(1,this.pics.size>>3);
    for(const e of old){if(n--<=0&&this.pics.size<=Q.cap&&this.bytes<=Q.mb*1048576)break;this.drop(e)}
  }
  drop(e){
    e.dead=true;this.pics.delete(e.key);this.bytes-=e.pic.width*e.pic.height*4;this.dropped++;
    const s=this.sets.get(e.set),i=s?s.indexOf(e):-1;if(i>=0)s.splice(i,1);if(s&&!s.length)this.sets.delete(e.set);
    for(const k of [e.look,e.face])if(this.looks.get(k)===e){const o=s&&s[0];if(o)this.looks.set(k,o);else this.looks.delete(k)}
  }
  clear(){this.pics.clear();this.sets.clear();this.looks.clear();this.bytes=0}
}

/* the models' store for the bake (unit3d.js UnitStore): while a figure is only asked for nothing is made, what is missing is noted
   (wantB, wantC) and made in the bake's own time (live: SpriteBake.step). kid: a body's number, the same whenever it is made again */
class BakeStore extends UnitStore{
  constructor(V){super(V,{...SPRITE_BAKE.store,bold:SPRITE_BAKE.bold});this.live=false;this.missed=false;this.wantB=new Map();this.wantC=new Map();this.kids=new Map()}
  // (rows sent to the first texture unit, whichever the last shot left active: the library binds a texture it holds bound without
  //  making its unit the active one, and the rows went to the other sheet)
  send(t,y,n){const r=this.V.r;r.state.activeTexture(r.getContext().TEXTURE0);super.send(t,y,n)}
  body(L,o){
    const M=this.looks.get(L),b=M&&M[o];if(b&&b.on){b.used=this.clock;return b}
    if(!this.live){const key=(L.beast?beastKey(L):rigKey(L))+o;if(!this.bodies.get(key)){this.wantB.set(key,[L,o]);return null}}
    this.made=0;const n=super.body(L,o);if(n&&n.kid===undefined){let k=this.kids.get(n.key);if(k===undefined)this.kids.set(n.key,k=this.kids.size+1);n.kid=k}return n
  }
  pose(s,clip,t){
    if(!this.live&&(s.epoch!==this.epoch||!s.clips.has(clip))){this.missed=true;let w=this.wantC.get(s);if(!w)this.wantC.set(s,w=new Set());w.add(clip);return 0}
    return super.pose(s,clip,t)
  }
  // (a body or a stance made, its time kept for the note: SpriteBake.stat)
  timed(f){const S=SpriteBake.stat,t=performance.now();f();const d=performance.now()-t;S.made++;S.makeMs+=d;if(d>S.makeWorst)S.makeWorst=d}
  // (what was noted, made till the clock says until: true, more is left)
  work(until){
    this.live=true;
    try{
      for(const [key,[L,o]] of this.wantB){if(performance.now()>=until)return true;this.wantB.delete(key);this.timed(()=>this.body(L,o))}
      for(const [s,w] of this.wantC){for(const clip of w){if(performance.now()>=until)return true;w.delete(clip);if(s.epoch!==this.epoch||!s.clips.has(clip))this.timed(()=>super.pose(s,clip,0))}this.wantC.delete(s)}
      return false
    }finally{this.live=false}
  }
}

// (a clip's number, for a picture's key)
const BAKE_CLIPS=new Map(),bakeClip=c=>{let i=BAKE_CLIPS.get(c);if(i===undefined)BAKE_CLIPS.set(c,i=BAKE_CLIPS.size+1);return i};
/* the shader's part of a taken figure: a corner found as the 3D view finds it (unit3d.js UNIT_GLSL), lit by the table's one light,
   in the screen's own colours */
const BAKE_DEEP=3,BAKE_GLSL={
  vert:()=>UNIT_GLSL+'varying vec3 vC,vN;varying float vD;void main(){unitPut();vC=uC;vN=uN;vec4 p=viewMatrix*vec4(uAt,1.);vD=p.z-(viewMatrix*vec4(unitA.xyz,1.)).z;gl_Position=projectionMatrix*p;}',
  frag:'uniform vec3 sun,lit;uniform float rich;varying vec3 vC,vN;varying float vD;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;'+
    'float l=dot(n,sun)*.5+.5;if(lit.z>0.)l=min(1.,floor(l*lit.z)/(lit.z-1.));vec3 c=pow(vC,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,rich);gl_FragColor=vec4(clamp(c*mix(lit.x,lit.y,l),0.,1.),clamp((vD*'+BAKE_DEEP+'.+128.)/255.,.01,1.));}'
};

/* the people and the beasts asked of the bake: the 3D view's own code decides how each stands (march, fight, down, the beasts'),
   and what it puts is noted (rec: the bodies of one figure, each its look, stance and place by the first) instead of shown; the
   facing is snapped to the table's, the stances' times to its frames. taken (replay): the same put again at a cell of the sheet */
class BakeUnits extends Units3D{
  constructor(V){
    V.units3=new BakeStore(V);super(V,V.scene,null,()=>0,V.cam);
    this.rec={n:0,parts:[],bad:false,face:0,flip:false,west:false,k:1,x:0,y:0,z:0,mx:0,mz:0};this.replay=false;this.fights=false;this.on=true;
    this.kin=new WeakMap();this.kinds=new Map()
  }
  meshes(){
    const T=THREE,L=SPRITE_BAKE.light,s=Math.hypot(...L.sun),Q=SPRITE_BAKE;
    const m=new T.ShaderMaterial({uniforms:{...this.store.U,plain:{value:0},sun:{value:new T.Vector3(L.sun[0]/s,L.sun[1]/s,L.sun[2]/s)},lit:{value:new T.Vector3(L.dark,L.bright,L.tones)},rich:{value:Q.rich}},
      vertexShader:BAKE_GLSL.vert(),fragmentShader:BAKE_GLSL.frag,side:T.DoubleSide});
    this.mesh=new T.Mesh(this.geos[0],m);this.mesh.frustumCulled=this.mesh.matrixAutoUpdate=false;this.mesh.visible=false;this.scene.add(this.mesh);
    // (none of the 3D view's own passes: no mark behind what hides him, no shadows)
    this.mark={};this.twin={};this.round={};this.cast=null
  }
  // (one figure begun: nothing put yet)
  begin(){const R=this.rec;this.n=0;R.n=0;R.bad=false;R.mx=R.mz=0;this.clock=performance.now()/1000;this.store.missed=false;this.on=true;this.plain=false;this.lit=false}
  end(){}
  torch(){}
  wade(){}
  twist(){}
  wash(){}
  // (his lean in the table's steps; his place moved: where his picture is drawn, not his body)
  lean(v){const s=SPRITE_BAKE.lean,q=s>0?Math.round(v/s):0;this.data[this.j+14]=q*s;if(!this.replay&&this.rec.n)this.rec.parts[this.rec.n-1].lean=q}
  move(x,z){const R=this.rec;R.mx+=x/R.k;R.mz+=z/R.k}
  /* (in a fight every man of a kind is shown as one of the table's few of them (fight.looks; 0: each his own): the six heads of
     hair and skins of a kind are six times the pictures, and no one tells them apart at this size. His dress, his arms and his
     mount are his own: the first man seen of each stands for the rest) */
  wears(u,down){
    const L=super.wears(u,down),n=SPRITE_BAKE.fight.looks;if(!n||u.hero||!L||L.beast||!L.race)return L;
    let P=this.kin.get(L);
    if(!P){const k=(u.v||0)%n+'|'+rigKey({...L,skin:'',hair:'',beard:'',shortHair:''})+'|'+(L.mount||'')+'|'+(L.barded?L.bard||1:'');P=this.kinds.get(k);if(!P)this.kinds.set(k,P=L);this.kin.set(L,P)}
    return P
  }
  // (your hero faces where you aim; and a picture is of one way: who looks one way and goes another is taken as he looks, a mount as it goes)
  footing(u,moved,shoots,four,aim,deed){const s=super.footing(u,moved,shoots,four,aim??(u.hero&&B&&Number.isFinite(B.aim)?B.aim:null),deed);if(!four){s.r=s.t=0;s.l=s.d}return s}
  // (a stance's time on the table's frames: [t, its frame])
  snap(C,clip,t,most=99){
    const Q=SPRITE_BAKE,k=clip.split(':')[0],c=C[k]||[1,0],m=Math.max(1,Math.min(c[0],this.fights&&Q.fight[k]||Q.frames[k]||Q.other,most)),S=this.sn||(this.sn=[0,0]);
    if(c[1]){const f=Math.floor((t-Math.floor(t))*m)%m;S[0]=(f+.02)/m;S[1]=f}else{const f=m>1?Math.round(Math.max(0,Math.min(1,t))*(m-1)):0;S[0]=m>1?f/(m-1):0;S[1]=f}
    return S
  }
  put(L,o,x,y,z,k,dir,low,lt,high,ht){
    if(this.replay)return super.put(L,o,x,y,z,k,dir,low,lt,high,ht);
    const R=this.rec,Q=SPRITE_BAKE,b=this.store.body(L,o);if(!b||R.bad){R.bad=true;return false}
    if(!R.n){
      const n=Q.facings,q=2*Math.PI/n,f=((Math.round(dir/q)%n)+n)%n,c=Math.cos(f*q);
      R.west=c<-.01;R.flip=Q.mirror&&R.west;R.face=R.flip?((n>>1)-f+n)%n:f;R.turn=f*q-dir;R.k=k;R.x=x;R.y=y;R.z=z
    }
    // (every body of the figure turned as its first was, to its facing; one facing west taken as its eastern twin)
    const d0=R.flip?Math.PI-dir-R.turn:dir+R.turn,d=R.face?d0:d0+Q.turn,C=b.stance.rig.clips;let s=this.snap(C,low,lt,high===low?99:Q.under);const fl=s[1];lt=s[0];s=this.snap(C,high,ht);const fh=s[1];ht=s[0];
    if(!super.put(L,o,x,y,z,k,d,low,lt,high,ht)||this.store.missed){R.bad=true;if(this.n>R.n)this.n=R.n;return false}
    const p=R.parts[R.n]||(R.parts[R.n]={});R.n++;
    p.L=L;p.o=o;p.kid=b.kid;p.dir=d;p.low=low;p.lt=lt;p.high=high;p.ht=ht;p.fl=fl;p.fh=fh;p.lean=0;
    p.x=Math.round((x-R.x)/R.k*2)/2;p.y=Math.round((y-R.y)/R.k*2)/2;p.z=Math.round((z-R.z)/R.k*2)/2;return true
  }
  // (a joint of the figure's last body on its picture, figure px from its foot: [across, down])
  spotOn(w,out){const R=this.rec,P=this.spot(w),V=this.V;out[0]=(P.x-R.x)/R.k*V.u;out[1]=-((P.y-R.y)-(P.z-R.z)*V.tan)/R.k*V.u+SPRITE_BAKE.sole;return out}
  // (a job's bodies put again, its foot at (x, y) of the scene: false, a body of it cannot be made now)
  again(parts,x,y){
    for(const p of parts){if(!super.put(p.L,p.o,x+p.x,y+p.y,p.z,1,p.dir,p.low,p.lt,p.high,p.ht))return false;this.data[this.j+14]=p.lean*SPRITE_BAKE.lean}
    return true
  }
  // (the sheet's bodies shown for a shot, and put away)
  show(){this.geos[0].instanceCount=this.n;this.geos[0].setDrawRange(0,this.most);this.buf.clearUpdateRanges();this.buf.addUpdateRange(0,this.n*UNIT_AT.size);this.buf.needsUpdate=true;this.mesh.visible=this.n>0}
  hide(){if(this.mesh)this.mesh.visible=false;this.n=0;this.most=this.least=0}
}

/* a figure's picture for a painter, one record set again for each (SpriteBake.pick): pic, the canvas (at the px the map's zoom
   needs), drawn by draw() in a frame whose origin is his foot and whose unit is a figure px, turned by sx (-1: he faces west, the
   frame flipped as a sprite's is); hand, free, back: his weapon's hand, his off hand's torch and his shoulders on it, as a sprite's
   anchors (figures.js FIG_ANCHORS; null: none); mx, my: his body moved off his foot (a dodge, a throw) */
class BakedFigure{
  constructor(){this.pic=null;this.sx=1;this.own=1;this.x=this.y=this.w=this.h=0;this.hand=[0,0];this.free=[0,0];this.back=[0,0];this.mx=this.my=0;this.exact=false;this.width=0;this.height=0}
  // (c: the picture or one made of it (whitened, paled, its outline pad px wider), fx, fy: moved figure px)
  draw(c=this.pic,fx=0,fy=0,pad=0){
    const u=this.w/this.pic.width;
    if(this.own<0){ctx.save();ctx.scale(-1,1);ctx.drawImage(c,this.x-fx-pad*u,this.y+fy-pad*u,this.w+2*pad*u,this.h+2*pad*u);ctx.restore()}
    else ctx.drawImage(c,this.x+fx-pad*u,this.y+fy-pad*u,this.w+2*pad*u,this.h+2*pad*u)
  }
}

const SpriteBake={
  view:null,units:null,ready:false,warmed:false,cache:new BakeCache(),fig:new BakedFigure(),first:new Map(),rest:new Map(),out:new Map(),wide:new Set(),frame:0,dead:false,fails:0,
  stat:{shots:0,pics:0,ms:0,worst:0,asked:0,hit:0,near:0,miss:0,per:1,boot:0,first:0,made:0,makeMs:0,makeWorst:0},now:{footX:0,footZ:0,up:0,x:0,y:0,L:0},
  testing:typeof location!=='undefined'&&/[?&]test=/.test(location.search),
  // (asks: what the page's address says of the switch for this visit, ?bake=1 or ?bake=0; null, nothing: the table's)
  asks:typeof location!=='undefined'&&/[?&]bake=([01])\b/.test(location.search)?RegExp.$1==='1':null,
  // (whether figures are asked of it now: the switch, and its renderer made; not yet, its making is begun and the sprites stand)
  live(){return this.wanted()&&!!this.view&&!this.view.lost&&this.ready},
  wanted(){const Q=SPRITE_BAKE;return (this.asks??Q.on)&&!this.dead&&(!this.testing||Q.test)},
  /* (the camera and its sheet alone, made once the library is there, for whoever takes pictures with it: the figures (boot), the
     portraits (gfx/busts.js: no figure's body or shader is made for them). One lost is made again, three times at most. null: not
     yet, or never (dead: no library, no WebGL 2) */
  lens(){
    if(this.view&&!this.view.lost)return this.view;
    if(this.view){this.drop();if(++this.fails>2){this.dead=true;return null}}
    if(!window.THREE){Lib3D.load(null,()=>{this.dead=true});return null}
    try{return this.view=new BakeView()}catch(e){console.warn('Sprite capture: off ('+e.message+'), the sprites stand');this.dead=true;this.view=null;return null}
  },
  /* (its renderer made (lens): in the bake's own time, never in a painter's; then its one shader, made by the
     graphics chip beside the game where it can (compileAsync), so the first shot waits for nothing: ready) */
  boot(){
    if(this.units&&this.view&&!this.view.lost)return this.ready;this.ready=false;
    const t=performance.now(),V=this.lens();if(!V)return false;
    try{
      const M=this.units=new BakeUnits(V),done=()=>{if(this.view===V){M.mesh.visible=false;this.ready=true}};
      M.grow();M.mesh.visible=true;V.r.setRenderTarget(V.rt);
      if(V.r.compileAsync)V.r.compileAsync(V.scene,V.cam).then(done,done);else{V.r.compile(V.scene,V.cam);done()}
      V.r.setRenderTarget(null);this.stat.boot=performance.now()-t;return this.ready
    }catch(e){console.warn('Sprite capture: off ('+e.message+'), the sprites stand');this.dead=true;this.view=null;return false}
  },
  /* (the first shot's own cost (the textures sent, the shader's first use) paid as soon as the renderer stands, at the menu or while
     the game loads, on any man: not at the first frame of the map) */
  warm(){this.warmed=true;try{const k=Object.keys(ST).find(k=>!ST[k].beast&&!ST[k].mounted&&!ST[k].wildlife),L=k&&lookOf(k,0,false,0);if(unitLooks(L))this.figure(M=>M.put(L,0,0,0,0,1,0,'idle',0,'idle',0),0,0,2)}catch(e){}},
  drop(){if(this.view)this.view.dispose();this.view=null;this.units=null;this.ready=false;this.cache.clear();Stills.drop();Busts.drop();this.first.clear();this.rest.clear();this.out.clear()},
  /* a frame's share of the work, ms of it at most: the renderer made, the bodies and stances asked for made, the last shot's
     pictures cut once its px are there (one a frame at least), then the figures waiting stood for the next shot, a sheet of them;
     those with no picture at all first. now: nothing is waited for (a test, a sheet of pictures: flush) */
  step(ms=SPRITE_BAKE.ms,now=false,figs=this.wanted()){
    this.frame++;const busts=Busts.due();if(!figs&&!busts)return;const t0=performance.now(),S=this.stat;
    if(figs?!this.view||this.view.lost||!this.ready:!this.lens()){if(figs)this.boot();return}
    const M=this.units,V=this.view,until=t0+ms,Q=SPRITE_BAKE;if(figs){M.store.tick();if(!this.warmed)this.warm()}
    // (the pictures and the models turn about for the frame's first place, so neither waits on the other in a frame with little time)
    // (a portrait first: someone is looking at the window it is in)
    const pics=()=>{
      const held=!!V.held;if(!V.take(until,now)||held&&performance.now()>=until)return;
      if(busts&&Busts.shoot(V,until)||!figs)return;
      const n=this.first.size+this.rest.size;if(!n){Stills.shoot(V);return}
      if(!now&&!this.first.size&&n<Q.batch){const j=this.rest.values().next().value;if(this.frame-j.born<Q.gather)return}
      this.shoot(Q.batch)
    };
    const work=()=>{if(figs&&!M.store.work(until)&&(now||performance.now()<until))Stills.work(V,until)};
    if(this.frame&1){pics();if(performance.now()<until)work()}else{work();if(performance.now()<until||now)pics()}
    const d=performance.now()-t0;S.ms+=d;if(d>S.worst)S.worst=d;S.per=S.pics?S.ms/S.pics:0
  },
  // (all that waits made now, however long it takes: tests and sheets of pictures, never the game)
  flush(){for(let i=0;i<4000&&this.wanted()&&!this.dead;i++){this.step(1e9,true);if(this.ready&&!this.view.held&&!this.first.size&&!this.rest.size&&!this.units.store.wantB.size&&!this.units.store.wantC.size&&!Stills.want.size)break}},
  // (the frame's call (main.js paintIdle): what is left of the frame's time, the table's ms at most, least of it in a late frame;
  //  in the 3D view, where no one asks for a figure's picture, nothing of theirs is made at all: the portraits' alone, while any waits)
  idle(){const Q=SPRITE_BAKE,figs=this.wanted()&&(!!this.units||!WORLD3D.on);if(!figs&&!Busts.due()){this.frame++;return}const ms=Math.max(Q.least,Math.min(Q.ms,FrameBudget.left()));FrameBudget.task('figure captures',t=>this.step(t,false,figs),ms)},
  // (the next jobs stood for one shot, n at most; a wide one alone: how many)
  shoot(n){
    const M=this.units,Q=SPRITE_BAKE,jobs=[],C=this.cache;
    take:for(const q of [this.first,this.rest])for(const [key,j] of q){
      if(jobs.length&&(j.wide||jobs.length>=n))break take;
      q.delete(key);if(this.frame-j.at>Q.wait||C.pics.has(key))continue;jobs.push(j);this.out.set(key,j);if(j.wide)break take
    }
    if(!jobs.length)return 0;
    M.replay=true;M.store.live=true;M.n=0;M.most=M.least=0;M.clock=performance.now()/1000;
    try{const t=performance.now(),got=this.view.shot(jobs,jobs[0].wide,()=>M.show(),()=>M.hide());if(!this.stat.shots++)this.stat.first=performance.now()-t;return got}
    finally{M.replay=false;M.store.live=false;M.hide()}
  },
  // (a job: the bodies of a figure asked for and not made, stood on the sheet (stand) and handed its picture (done); one that ran
  //  out of its cell is taken again wide, as all of its look are from then on)
  job(key,set,look,face,f,parts){
    const M=()=>this.units,j={key,set,look,f,parts,at:this.frame,born:this.frame,wide:this.wide.has(look),
      stand:(v,x,y)=>M().again(parts,x,y),
      done:pic=>{
        this.out.delete(key);if(!pic)return;if(pic.edge&&!j.wide){this.wide.add(look);j.wide=true;j.at=j.born=this.frame;this.first.set(key,j);return}
        this.cache.add(key,set,look,face,f,pic,this.frame);this.stat.pics++}};
    return j
  },
  /* a figure asked for: run has the models' code put it (true: it stood), at map or field px (x, z); e: the screen's px a figure px
     where it will be drawn, fights: in a fight (the table's fewer frames). Its picture (this.fig), or null: none made yet, his
     sprite's turn, as for one that is not the bake's at all (off, a look with no model, a figure too small on the screen) */
  figure(run,x,z,e,fights=false){
    const M=this.units,W=World3D,was=W.now,n=this.now;n.footX=x;n.footZ=z;M.begin();M.fights=fights;W.now=n;let ok=false;
    try{ok=run(M)}finally{W.now=was}
    return ok&&!M.rec.bad&&M.rec.n?this.pick(M.rec,e):null
  },
  pick(R,e){
    const P=R.parts,p=P[0],S=this.stat,C=this.cache,Q=SPRITE_BAKE;let look=p.kid,set=R.face+'/'+bakeClip(p.low)+'.'+bakeClip(p.high),key=p.fl+'.'+p.fh+'.'+p.lean;
    for(let i=1;i<R.n;i++){const q=P[i];look+='_'+q.kid;set+='/'+bakeClip(q.low)+'.'+bakeClip(q.high);key+='/'+q.fl+'.'+q.fh+'.'+q.lean+'.'+q.x+','+q.y+','+q.z}
    const face=look+'/'+R.face;set=look+'/'+set;key=set+'/'+key;S.asked++;
    let E=C.get(key,this.frame),exact=!!E;
    if(E)S.hit++;
    else{
      const q=C.looks.has(look)?this.rest:this.first;let j=q.get(key)||this.out.get(key);
      if(j)j.at=this.frame;else if(q.size<512)q.set(key,this.job(key,set,look,face,[p.fl,p.fh,p.lean],P.slice(0,R.n).map(q=>({...q}))));
      if(Q.near)E=C.nearest(set,[p.fl,p.fh,p.lean],this.frame)||C.last(look,face,this.frame);
      if(E)S.near++;else{S.miss++;return null}
    }
    return this.lay(E.pic,R,e,exact)
  },
  // (the record a painter draws: the picture at the px the zoom needs, its place about his foot, his anchors)
  lay(pic,R,e,exact){
    const F=this.fig,M=this.units,Q=SPRITE_BAKE;let c=pic;
    if(c.res>1&&e<.75*c.res)c=bakeLow(c);
    // (on the map, zoomed out past a px a px: the map's own smaller pictures, as its sprites are drawn; a field of its own draws its own px)
    const r=c.res;F.x=-c.ax/r;F.y=-c.ay/r+Q.sole;F.w=c.width/r;F.h=c.height/r;if(e<.99*r&&e>.05&&(!B||B.world||G.mode!=='battle'))c=mapPic(c,e/r);
    F.pic=c;F.width=F.w;F.height=F.h;F.exact=exact;F.sx=R.west?-1:1;F.own=R.west&&!R.flip?-1:1;F.mx=R.mx*F.own*Q.size;F.my=R.mz*Q.size;
    M.spotOn(UNIT_SPOT.hand,F.hand);M.spotOn(UNIT_SPOT.flame,F.free);M.spotOn(UNIT_SPOT.back,F.back);
    if(F.own<0){F.hand[0]=-F.hand[0];F.free[0]=-F.free[0];F.back[0]=-F.back[0]}
    return F
  },
  // (the screen's px a figure px drawn now, k: the painter's own scale still to come)
  scale(k=1){const T=ctx.getTransform();return Math.hypot(T.a,T.b)*k},
  // ---- who asks
  /* a marcher on the map (marchdraw.js drawMarcherAt): G what he carries (marchgear.js), pose his sprite's on a slope or over an
     edge, fl his flight (world/flight.js MapFlight) */
  marcher(u,o,G,pose,fl){
    if(!this.live())return null;const S=ST[u.type]||{},hero=u.type==='hero',k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale;
    const L=hero?this.heroLook(u,o):S.beast?beastLook(u.type,o.mapKind==='monster'?1:0,u.row==='leader'?0:u.id%6):fl.air?null:marchLook(u,o);if(!unitLooks(L))return null;
    const g=this.kit,e=this.scale(k);if(e<SPRITE_BAKE.small)return null;g.torch=G.torch>0?1:0;g.bare=G.bare;g.lit=1;
    return this.figure(M=>M.march(u,o,L,g,BAKE_ACT,pose,0,fl.up),u.x,u.y,e)
  },
  kit:{torch:0,bare:false,lit:1},
  heroLook(u,o){const look=dressedIn(dressClimAt(o.x,o.y),()=>spriteLook('hero',0,true,0,o.look().col));return u.stance?easeLook(look):u.afoot?footLook(look):look},
  // (a mount no one rides, led or tied: marchdraw.js drawMountAt)
  mount(m,L){
    if(!this.live()||!L?.mount||!mountLooks(L))return null;const e=this.scale(WORLD_BATTLE.sprite/WORLD_BATTLE.scale);
    return e<SPRITE_BAKE.small?null:this.figure(M=>M.beasts.led(m,L,0),m.x,m.y,e)
  },
  // (a man or a beast in a fight, on the map or on a field of its own: render.js drawUnitAt; knocked down, down)
  fighter(u,moved,cl,hit){
    if(!this.live()||!SPRITE_BAKE.fight.on||!unitLooks(modelLook(u))||u.hero&&(u.aloft||BattleFlight.phase(u)))return null;const p=B.world?B.world.world(u):u,e=this.scale();
    return e<SPRITE_BAKE.small?null:this.figure(M=>M.fight(u,moved,cl,hit,0),p.x,p.y,e,true)
  },
  downed(u){
    if(!this.live()||!SPRITE_BAKE.fight.on||!STAGGER.on)return null;const p=B.world?B.world.world(u):u,e=this.scale();
    return e<SPRITE_BAKE.small?null:this.figure(M=>M.down(u),p.x,p.y,e,true)
  },
  // (told in the frame timings and the developer console: what it holds and what it has cost)
  note(){const S=this.stat,C=this.cache;return 'Sprite capture: '+C.pics.size+' pictures, '+(C.bytes/1048576).toFixed(1)+' MB; '+S.pics+' taken in '+S.shots+' shots, '+S.ms.toFixed(0)+' ms in all ('+S.per.toFixed(2)+' ms a figure, '+S.worst.toFixed(1)+' ms the longest frame; the renderer '+S.boot.toFixed(0)+' ms, the first shot '+S.first.toFixed(0)+' ms; '+S.made+' bodies and stances '+S.makeMs.toFixed(0)+' ms, '+S.makeWorst.toFixed(1)+' the longest); asked '+S.asked+': '+S.hit+' made, '+S.near+' stood in, '+S.miss+' sprites; '+(this.first.size+this.rest.size)+' waiting'}
};
const BAKE_ACT={dy:0};
