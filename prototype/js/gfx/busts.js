'use strict';
/* ---------- faces and portraits as pictures taken of the 3D models (the owner, 2026-12-25: "Please use 3d model for faces or
   portrait (if any) for now. Use for all things"; doc/SPRITE_CAPTURE_DESIGN.md "Portraits"). Wherever the game shows someone's
   face (the dialogue box, the Army window, a window's cards, the battle's cards, a boss's bar), the picture is one taken of the
   model the map shows for them: head and shoulders, a little turned, dressed and armed as the model is. In the 2D view and the
   3D view alike.
   One entry, Busts.pic(look, old): the picture of that look's model, as an <img>'s URL. The look is the one the map's figure is
   built from (a sprite's who: people.js peopleSprite; a beast's: beast3d.js beastLook); old() is today's picture (a painting, the
   portrait engine's face, the sprite), given back as it was whenever a picture cannot be: the switch off (BUSTS.on, ?busts=0),
   a thing with no model, no WebGL 2, the library not there, a test run that did not ask.
   A picture is taken once, in the captures' own time and on their hidden renderer (spritebake.js BakeView: no second one, none a
   picture; a few a frame), at the size its box on the screen needs, and kept by its look (bounded). Till it is made a blank
   stands for it, a URL of its own: the page's <img>s that wait are found by it and given the picture (no box moves: both are
   square). Looks only: nothing of the game reads a picture ---------- */
/* BUSTS, the one table.
   on: the switch (false: today's pictures everywhere); test: on in a test run too (off there unless a suite sets it: the suites
     read today's pictures).
   sizes: a picture's px a side, the smallest that covers its box (the box's px on the page × the screen's px a page px, dpr of
     them at most; near: a box that much larger than a size still takes it); box: the box of one not on the page (page px);
     fine: drawn that many times larger and brought down, for its edges.
   turn: how far a person is turned from facing you (rad), look: the share of it his head is turned back to you; ease: where in
     his round at ease he is taken (rig3d.js ease: looking straight before him); pitch: how far down he is looked at (rad).
   man: his frame, in his model's px: over, clear above the top of his head or hat; chest, how far under his shoulders it ends;
     most, a frame no taller than that (a tall hat's top is cut, not his face made small); a troll's by his size.
   beast: turn, as a person's; wide: its frame by its head's size; back: moved that share of it toward its body; all: its frame
     by all of it, one with no head of its own (a spider) or of those kinds (whole).
   eyes: a person's two eyes, as the captures' small figures have them [how high on his head, wide, tall, from its middle] (the
     map's model has a dark band or none: no face at a portrait's size; null: as the map's).
   light: the sun [east, up, toward you], dark and bright: the share of a colour turned from it and to it; rim: how much lighter
     an edge turned away from you is; rich: the colours' strength.
   back: the cloth behind them, its middle and its edge; blank: the figure on a blank's.
   batch: the pictures a shot at most; every: the page is looked over that often at least, frames, while any picture is kept;
   cap: the pictures kept, mb: and their files' size at most (the longest unseen go first); gone: the dropped ones remembered;
   type, q: a picture's file */
const BUSTS={on:true,test:false,sizes:[64,128,256],near:1.12,dpr:3,box:48,fine:2,turn:.5,look:.35,ease:.325,pitch:.1,
  man:{over:.45,chest:1.9,most:8.2},beast:{turn:.95,wide:1.7,back:.2,all:1.08,whole:['slime']},eyes:[14.6,.36,.3,.52],
  light:{sun:[-.5,.6,.62],dark:.46,bright:1.1,rim:.16},rich:1.1,back:['#6e6253','#2b251f'],blank:'#544a3f',
  batch:3,every:30,cap:240,mb:12,gone:2000,type:'image/png',q:.92};

/* a look's model stood still for its picture: the map's own body (rig3d.js Rig3D, your hero's his own cut: own; a beast's:
   monsterrig3d.js beastRig), at ease and off its mount, turned, its corners set where its joints hold them (no skeleton: it never
   moves). x, y, z, r: the middle of what its picture shows and half its side; faces: how squarely a person's head faces you (1: full) */
class BustModel{
  constructor(L,own){
    const T=THREE,Q=BUSTS,man=!L.beast,bold=Q.eyes&&{...RIG_WHOLE,gear:RIG_WHOLE.arm,haft:1,eyes:Q.eyes};
    const r=man?new Rig3D(L.mount?{...L,mount:null}:L,{own,bare:true,bold}):beastRig(L,{bare:true});
    r.act('idle',man?Q.ease:0);if(man)r.head.rotation.y-=Q.turn*Q.look;r.hip.updateMatrixWorld(true);
    const P=r.points,J=r.joints,n=P.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),turn=new T.Matrix4().makeRotationY(man?Q.turn:Q.beast.turn),
      M=r.bones.map(b=>new T.Matrix4().multiplyMatrices(turn,b.matrixWorld).multiply(new T.Matrix4().makeTranslation(-b.userData.x,-b.userData.y,-b.userData.z))),
      a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
    for(let i=0;i<n;i++){a.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(M[J[i*4]]);pos[i*3]=a.x;pos[i*3+1]=a.y;pos[i*3+2]=a.z}
    // (a face as its three corners lie, a rounded one as each corner was told to face: rig3d.js soft)
    for(let t=0;t<n;t+=3){
      const s=r.soft.get(t/3);
      if(s){for(let k=0;k<3;k++){a.set(...s[k]).transformDirection(M[J[(t+k)*4]]);nor.set([a.x,a.y,a.z],(t+k)*3)}continue}
      a.fromArray(pos,t*3);b.fromArray(pos,t*3+3).sub(a);c.fromArray(pos,t*3+6).sub(a);b.cross(c).normalize();for(let k=0;k<3;k++)nor.set([b.x,b.y,b.z],(t+k)*3)
    }
    const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(r.colors,3));
    this.mesh=new T.Mesh(g,Busts.kit.mat);this.mesh.frustumCulled=false;
    // (what is on its head, and on what hangs from its head: a helm, its hair, a beast's jaw and horns; none of its own: all of it)
    const head=!man&&Q.beast.whole.includes(L.beast)?null:r.head||null,on=r.bones.map(j=>{for(let q=j;q;q=q.parent)if(q===head)return true;return !head}),B=[9e9,9e9,-9e9,-9e9];let z=0,m=0;
    for(let i=0;i<n;i++)if(on[J[i*4]]){const x=pos[i*3],y=pos[i*3+1];if(x<B[0])B[0]=x;if(y<B[1])B[1]=y;if(x>B[2])B[2]=x;if(y>B[3])B[3]=y;z+=pos[i*3+2];m++}
    this.z=m?z/m:0;const W=new T.Matrix4(),at=j=>a.setFromMatrixPosition(W.multiplyMatrices(turn,j.matrixWorld));
    if(man){
      // (from over his head to under his shoulders, his head's joint its middle across)
      const K=Q.man,k=L.size||1,low=(at(r.arms[0].upper).y+at(r.arms[1].upper).y)/2-K.chest*k,top=Math.min(B[3]+K.over*k,low+K.most*k);
      this.x=at(head).x;this.y=(top+low)/2;this.r=(top-low)/2;this.faces=W.elements[10]
    }else{
      const K=Q.beast,w=Math.max(B[2]-B[0],B[3]-B[1])/2;this.r=w*(head?K.wide:K.all);this.x=(B[0]+B[2])/2-(head?K.back*this.r:0);this.y=(B[1]+B[3])/2
    }
  }
  // (the camera on it: looking a little down at the middle of its frame)
  aim(cam){const p=BUSTS.pitch,r=this.r;cam.left=-r;cam.right=r;cam.top=r;cam.bottom=-r;cam.updateProjectionMatrix();
    cam.position.set(this.x,this.y+Math.sin(p)*300,this.z+Math.cos(p)*300);cam.lookAt(this.x,this.y,this.z);cam.updateMatrixWorld(true)}
  free(){this.geo.dispose()}
}

/* one look's picture: key (all that shapes its model), L its look, own (your hero's own cut), old() today's picture.
   url: the picture made, px a side; want: the size its box asks (0: not seen on the page yet); stand: its blank's URL;
   fall: today's picture, once it is known it can have none; at: when it was last asked for or seen; n: its file's bytes;
   out: on the sheet or being made a file; seen: found on the page once */
class Bust{
  constructor(key,L,own,old){Object.assign(this,{key,L,own,old,url:'',px:0,want:0,stand:'',fall:null,at:0,n:0,out:false,seen:false,M:null,urls:[]})}
  // (the size taken next: its box's, or the table's for one not on the page)
  get size(){return this.want||Busts.sizeOf(BUSTS.box)}
  // (its model drawn in its box of the sheet: BakeView each)
  draw(r){const K=Busts.kit;this.M.aim(K.cam);K.scene.add(this.M.mesh);try{r.render(K.scene,K.cam)}finally{K.scene.remove(this.M.mesh)}}
  // (its box of the sheet's px (D, W wide, the bottom row first) brought down to the picture, on its cloth)
  cut(D,W,{x,y,w,h,px}){
    const big=mkc(w,h,g=>{const im=g.createImageData(w,h);for(let j=0;j<h;j++){const o=((y+h-1-j)*W+x)*4;im.data.set(D.subarray(o,o+w*4),j*w*4)}g.putImageData(im,0,0)});
    return mkc(px,px,g=>{Busts.cloth(g,px);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(big,0,0,px,px)})
  }
  // (handed over: null, its shot was lost with the renderer: taken again)
  done(pic){Busts.outN--;if(!pic){this.out=false;Busts.wait.add(this);return}const px=pic.width;pic.toBlob(f=>{this.out=false;Busts.keep(this,f,px)},BUSTS.type,BUSTS.q)}
}

const Busts={
  all:new Map(),urls:new Map(),gone:new Map(),keys:new WeakMap(),wait:new Set(),outN:0,clock:0,bytes:0,fresh:false,looked:0,plain:false,kit:null,face:null,
  stat:{made:0,shots:0,ms:0,worst:0,build:0,dropped:0},
  // (asks: what the page's address says of the switch for this visit, ?busts=1 or ?busts=0; null, nothing: the table's)
  asks:typeof location!=='undefined'&&/[?&]busts=([01])\b/.test(location.search)?RegExp.$1==='1':null,
  // (whether pictures are taken of the models now: the switch, a page to show them on, the captures' renderer not given up)
  on(){const Q=BUSTS;return (this.asks??Q.on)&&!this.plain&&!SpriteBake.dead&&(!SpriteBake.testing||Q.test)&&typeof document!=='undefined'&&!!URL.createObjectURL},
  // (f's pictures as today's: the paintings, the faces, the sprites, whatever the switch says)
  old(f){const was=this.plain;this.plain=true;try{return f()}finally{this.plain=was}},
  is(url){return typeof url==='string'&&url.startsWith('blob:')},
  /* THE ENTRY. The picture of look L's model (L, a figure's sprite for its look, or L(): asked only while pictures are taken; own: your hero's own cut), an <img>'s
     URL: the one made, else its blank, in whose place it comes once made. old(): today's picture, given whenever one cannot be */
  pic(L,old,own=false){
    if(!this.on())return this.old(old);
    let b=null;try{if(typeof L==='function')L=L();if(L&&L.getContext)L=L.who;b=L&&this.of(L,!!own,old)}catch(e){console.warn('Portraits: a look',e)}
    if(!b||b.fall!=null)return this.old(old);
    b.at=++this.clock;if(!b.url)this.fresh=true;return b.url||b.stand
  },
  // (a look's picture, begun the first time it is asked for; null: nothing of its kind has a model)
  of(L,own,old){
    let k=this.keys.get(L);if(k===undefined)this.keys.set(L,k=unitLooks(L.mount?{...L,mount:null}:L)?L.beast?'B'+beastKey(L):(own?'H':'M')+rigKey(L):'');if(!k)return null;
    let b=this.all.get(k);if(!b){this.all.set(k,b=new Bust(k,L,own,old));this.urls.set(b.stand=URL.createObjectURL(this.blank()),b);b.urls.push(b.stand);this.wait.add(b)}
    return b
  },
  // (the px a side for a box w page px wide: the table's smallest that covers it on this screen)
  sizeOf(w){const Q=BUSTS,n=w*Math.min(Q.dpr,typeof devicePixelRatio==='number'&&devicePixelRatio||1);return Q.sizes.find(s=>s*Q.near>=n)||Q.sizes[Q.sizes.length-1]},
  // ---- the page
  /* its <img>s looked over: one that shows a blank, or a smaller picture than there is now, given the picture; one whose box is
     larger than its picture was taken for, a larger one asked; one that can have none, today's picture. What is on the page is
     the last to be forgotten */
  sweep(){
    if(typeof document==='undefined')return;
    for(const img of document.querySelectorAll('img[src^="blob:"]')){
      const src=img.getAttribute('src'),b=this.urls.get(src)||this.back(src);if(!b)continue;
      if(b.fall!=null){if(b.fall)img.src=b.fall;continue}
      b.at=++this.clock;b.seen=true;const w=Math.max(img.clientWidth,img.clientHeight),s=w?this.sizeOf(w):0;
      if(s>b.want)b.want=s;if(b.want>b.px&&!b.out)this.wait.add(b);
      const now=b.url||b.stand;if(src!==now)img.src=now
    }
  },
  // (a picture that was dropped, on the page again (a window's cards kept as they were written): begun again by what it was of)
  back(src){const g=this.gone.get(src);if(!g)return null;this.gone.delete(src);const b=this.of(g.L,g.own,g.old);if(b){this.urls.set(src,b);b.urls.push(src)}return b},
  // (the cloth behind them, on a picture px a side)
  cloth(g,px){const [a,b]=BUSTS.back,q=g.createRadialGradient(px/2,px*.42,0,px/2,px*.42,px*.72);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,px,px)},
  // (the blank: the cloth and a head and shoulders on it, one file for all; each waiting picture a URL of its own to it)
  blank(){
    if(this.face)return this.face;const [a,b]=BUSTS.back,c=BUSTS.blank;
    return this.face=new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient></defs>'+
      '<rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="25" r="10" fill="'+c+'"/><path d="M11 64c0-13 9-21 21-21s21 8 21 21z" fill="'+c+'"/></svg>'],{type:'image/svg+xml'})
  },
  // ---- the captures' time (spritebake.js SpriteBake step, idle)
  /* whether any picture is to be taken or awaited; the page looked over first, if one not made yet was asked for since (its box
     is measured before it is taken), and every so often (BUSTS.every: a picture shown larger than it was taken). The renderer given up
     (no WebGL 2, no library) or the switch turned off: those waiting are today's pictures after all */
  due(){
    if(!this.all.size)return false;
    if(SpriteBake.dead||!this.on()){this.fail();return false}
    if(this.fresh||++this.looked>=BUSTS.every){this.fresh=false;this.looked=0;this.sweep()}
    return this.wait.size>0||this.outN>0
  },
  // (what its pictures are taken with, made once: a scene, a camera, the one material)
  gear(){
    if(this.kit)return this.kit;const T=THREE,L=BUSTS.light,s=Math.hypot(...L.sun);
    return this.kit={scene:new T.Scene(),cam:new T.OrthographicCamera(-1,1,1,-1,1,900),mat:new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,vertexShader:BUST_GLSL.vert,fragmentShader:BUST_GLSL.frag,
      uniforms:{sun:{value:new T.Vector3(L.sun[0]/s,L.sun[1]/s,L.sun[2]/s)},lit:{value:new T.Vector3(L.dark,L.bright,L.rim)},rich:{value:BUSTS.rich}}})}
  },
  /* those waiting stood on the sheet V, each in a box of its own, and drawn: the ones on the page first, the last asked first, a
     batch at most; a model more is made only while the clock says so (until; one at least). Whether any was */
  shoot(V,until){
    const Q=BUSTS,S=this.stat,t0=performance.now(),cells=[];let x=0,y=0,row=0,top=0;this.gear();
    for(const b of [...this.wait].sort((a,b)=>b.seen-a.seen||b.at-a.at)){
      if(cells.length>=Q.batch||cells.length&&performance.now()>=until)break;
      const px=b.size,s=px*Q.fine;if(x+s>V.W){x=0;y+=row;row=0}if(y+s>V.H)break;
      try{b.M=new BustModel(b.L,b.own);S.build++}catch(e){console.warn('Portraits: a model',e);this.none(b);continue}
      cells.push({j:b,x,y,w:s,h:s,px});x+=s;row=Math.max(row,s);top=Math.max(top,y+s)
    }
    if(!cells.length)return false;
    try{V.each(cells,top);for(const {j} of cells){j.out=true;this.outN++;this.wait.delete(j)}S.shots++}
    finally{for(const {j} of cells){j.M.free();j.M=null}}
    const d=performance.now()-t0;S.ms+=d;if(d>S.worst)S.worst=d;return true
  },
  // (a picture's file come: kept, unless a finer one came first, and shown; then the longest unseen dropped past the table's bounds)
  keep(b,file,px){
    if(!file||this.all.get(b.key)!==b||px<=b.px)return;const was=b.url;
    b.url=URL.createObjectURL(file);b.px=px;this.bytes+=file.size-b.n;b.n=file.size;b.urls.push(b.url);this.urls.set(b.url,b);this.stat.made++;
    this.sweep();if(was)URL.revokeObjectURL(was);this.trim()
  },
  trim(){
    const Q=BUSTS,most=Q.mb*1048576;if(this.all.size<=Q.cap&&this.bytes<=most)return;
    for(const b of [...this.all.values()].filter(b=>!b.out&&!this.wait.has(b)&&b.at<this.clock).sort((a,b)=>a.at-b.at)){
      if(this.all.size<=Q.cap*.85&&this.bytes<=most*.85)break;this.forget(b);this.stat.dropped++
    }
  },
  // (its files let go; what it was of kept by its URLs a while (BUSTS.gone of them), for a page that still names one: back)
  forget(b,keep=true){this.all.delete(b.key);this.wait.delete(b);this.bytes-=b.n;
    for(const u of b.urls){this.urls.delete(u);URL.revokeObjectURL(u);if(keep)this.gone.set(u,b)}
    for(const u of this.gone.keys()){if(this.gone.size<=BUSTS.gone)break;this.gone.delete(u)}},
  // (one that can have no picture: today's from now on, and on the page where its blank stands)
  none(b){this.wait.delete(b);try{b.fall=this.old(b.old)||''}catch(e){b.fall=''}this.fresh=true},
  // (none can: every one waiting today's picture, on the page too; those made forgotten)
  fail(){for(const b of this.all.values())this.none(b);this.fresh=false;this.sweep();for(const b of [...this.all.values()])this.forget(b,false);this.gone.clear();this.outN=0},
  // (the renderer lost or made again (SpriteBake drop): its shots' pictures are asked again by their own done)
  drop(){this.kit=null},
  // (told in the developer console: what it holds and what it has cost)
  note(){const S=this.stat;return 'Portraits: '+this.all.size+' kept, '+(this.bytes/1024).toFixed(0)+' KB; '+S.made+' made in '+S.shots+' shots, '+S.ms.toFixed(0)+' ms in all ('+(S.build?S.ms/S.build:0).toFixed(1)+' ms a picture, '+S.worst.toFixed(1)+' ms the longest frame); '+this.wait.size+' waiting, '+S.dropped+' dropped'}
};
/* the shader: a corner's own colour in the table's light, in the screen's colours; an edge turned from you a little lighter, so a
   dark head stands off its cloth */
const BUST_GLSL={
  vert:'varying vec3 vC,vN,vV;void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize((vec4(0.,0.,1.,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*p;}',
  frag:'uniform vec3 sun,lit;uniform float rich;varying vec3 vC,vN,vV;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=dot(n,sun)*.5+.5;'+
    'vec3 c=pow(vC,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,rich)*mix(lit.x,lit.y,l);c+=lit.z*pow(1.-abs(dot(n,vV)),3.)*smoothstep(-.2,.6,n.y+.4);gl_FragColor=vec4(clamp(c,0.,1.),1.);}'
};
