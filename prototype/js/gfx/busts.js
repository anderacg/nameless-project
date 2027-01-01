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
   the same shape). Looks only: nothing of the game reads a picture.
   Four shots (BUSTS.shots; the owner, 2027-01-01: "Recheck all portrait and fix to 3d models. If no models exist create new one for
   that"): a bust (every face), whole (all of him, his mount under him: the smithy, the upgrade climb, a unit card), arms (his weapon
   alone) and scene (a past's: gfx/pastscenes.js) ---------- */
/* BUSTS, the one table.
   on: the switch (false: today's pictures everywhere); test: on in a test run too (off there unless a suite sets it: the suites
     read today's pictures).
   sizes: a picture's px a side, the smallest that covers its box (the box's px on the page × the screen's px a page px, dpr of
     them at most; near: a box that much larger than a size still takes it); box: the box of one not on the page (page px);
     fine: drawn that many times larger and brought down, for its edges.
   turn: how far a person is turned from facing you (rad), look: the share of it his head is turned back to you; ease: where in
     his round at ease he is taken (rig3d.js ease: looking straight before him); pitch: how far down he is looked at (rad).
   shots: each kind of picture: wide, its width by its height; cloth: on the cloth (else nothing behind it); px: its one height, and
     passes, that many shots of it a part of a px apart laid over each other, for its edges (none: sizes and fine).
   slung: a long weapon in a bust (the owner, 2027-01-01), on his back with its head up beside his own, never before his face: lean
     from upright (rad), over, its top under the frame's, out, clear of his head, back, behind it, turn: how far its flat is turned to you (rad).
   whole: foot and ride, the least height shown of a man on foot and of a rider (his model's px; a taller one all of him), under, clear under
     his feet, turn: how far he is turned; arms: lean, clear round it, and how much broader it is than the map's (a blade is thin at this size).
   man: his frame, in his model's px: over, clear above the top of his head or hat; chest, how far under his shoulders it ends;
     most, a frame no taller than that (a tall hat's top is cut, not his face made small); a troll's by his size.
   beast: turn, as a person's; wide: its frame by its head's size; back: moved that share of it toward its body; all: its frame
     by all of it, one with no head of its own (a spider) or of those kinds (whole); face: a kind's own turn (an owl's eyes are before it).
   eyes: a person's two eyes, as the captures' small figures have them [how high on his head, wide, tall, from its middle] (the
     map's model has a dark band or none: no face at a portrait's size; null: as the map's).
   light: the sun [east, up, toward you], dark and bright: the share of a colour turned from it and to it; rim: how much lighter
     an edge turned away from you is; rich: the colours' strength.
   back: the cloth behind them, its middle and its edge; blank: the figure on a blank's.
   batch: the pictures a shot at most; every: the page is looked over that often at least, frames, while any picture is kept;
   cap: the pictures kept, mb: and their files' size at most (the longest unseen go first); gone: the dropped ones remembered;
   type, q: a picture's file */
const BUSTS={on:true,test:false,sizes:[64,128,256],near:1.12,dpr:3,box:48,fine:2,turn:.5,look:.35,ease:.325,pitch:.1,
  shots:{bust:{wide:1,cloth:true},whole:{wide:2/3},ride:{wide:1},arms:{wide:2/3},scene:{wide:720/267,px:267,passes:4}},
  slung:{lean:.2,over:.35,out:.15,back:2,turn:1.25},whole:{foot:22.5,ride:27,under:.6,turn:.5},arms:{lean:.5,clear:.6,stout:1.5},
  man:{over:.45,chest:1.9,most:8.2},beast:{turn:.95,wide:1.7,back:.2,all:1.08,whole:['slime'],face:{'bird owl':.5}},eyes:[14.6,.36,.3,.52],
  light:{sun:[-.5,.6,.62],dark:.46,bright:1.1,rim:.16},rich:1.1,back:['#6e6253','#2b251f'],blank:'#544a3f',
  batch:3,every:30,cap:240,mb:12,gone:2000,type:'image/png',q:.92};

/* bodies stood still and kept as one plain mesh (no skeleton: they never move): add(r, base, at, only), a rig in the pose it is in, set down by base;
   at(j, M): a joint's own place instead (null: where it is); only(j): the joints shown. aim(cam), free(): a shot's own */
class StillModel{
  constructor(){this.parts=[]}
  add(r,base,at,only){
    const n=r.points.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),p={pos,nor,col:Float32Array.from(r.colors),J:r.joints,n,on:StillModel.lay(r,base,at,only,pos,nor)};this.parts.push(p);return p
  }
  // (r's corners as it is posed, set down by base, and how each faces, into pos and nor; the joints shown)
  static lay(r,base,at,only,pos,nor){
    const T=THREE,P=r.points,J=r.joints,n=P.length/3,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),
      M=r.bones.map(b=>at&&at(b)||new T.Matrix4().multiplyMatrices(base,b.matrixWorld).multiply(new T.Matrix4().makeTranslation(-b.userData.x,-b.userData.y,-b.userData.z))),on=only?r.bones.map(only):null;
    for(let i=0;i<n;i++){a.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(M[J[i*4]]);if(on&&!on[J[i*4]])a.set(0,0,0);pos[i*3]=a.x;pos[i*3+1]=a.y;pos[i*3+2]=a.z}
    // (a face as its three corners lie, a rounded one as each corner was told to face: rig3d.js soft)
    for(let t=0;t<n;t+=3){
      const s=r.soft.get(t/3);
      if(s){for(let k=0;k<3;k++){a.set(...s[k]).transformDirection(M[J[(t+k)*4]]);nor.set([a.x,a.y,a.z],(t+k)*3)}continue}
      a.fromArray(pos,t*3);b.fromArray(pos,t*3+3).sub(a);c.fromArray(pos,t*3+6).sub(a);b.cross(c).normalize();for(let k=0;k<3;k++)nor.set([b.x,b.y,b.z],(t+k)*3)
    }
    return on
  }
  // (the box round the corners of part p whose joints test (none: all shown): [left, low, right, top, their middle toward you])
  box(p,test){
    const B=[9e9,9e9,-9e9,-9e9,0];let m=0;
    for(let i=0;i<p.n;i++){const j=p.J[i*4];if(test?!test(j):p.on&&!p.on[j])continue;const x=p.pos[i*3],y=p.pos[i*3+1];if(x<B[0])B[0]=x;if(y<B[1])B[1]=y;if(x>B[2])B[2]=x;if(y>B[3])B[3]=y;B[4]+=p.pos[i*3+2];m++}
    B[4]=m?B[4]/m:0;return B
  }
  done(){
    const T=THREE,g=this.geo=new T.BufferGeometry(),n=this.parts.reduce((a,p)=>a+p.n,0),all=(k)=>{const A=new Float32Array(n*3);let o=0;for(const p of this.parts){A.set(p[k],o);o+=p.n*3}return new T.BufferAttribute(A,3)};
    g.setAttribute('position',all('pos'));g.setAttribute('normal',all('nor'));g.setAttribute('color',all('col'));
    this.mesh=new T.Mesh(g,Busts.kit.mat);this.mesh.frustumCulled=false;this.parts=null
  }
  // (the camera on it: looking a little down at the middle of its frame; rx, ry: half its frame)
  aim(cam){const p=BUSTS.pitch,{rx=this.r,ry=this.r}=this;cam.left=-rx;cam.right=rx;cam.top=ry;cam.bottom=-ry;cam.updateProjectionMatrix();
    cam.position.set(this.x,this.y+Math.sin(p)*300,this.z+Math.cos(p)*300);cam.lookAt(this.x,this.y,this.z);cam.updateMatrixWorld(true)}
  free(){this.geo.dispose()}
  // (a person's rig as the pictures have him, and the turn a is stood at)
  static man(L,own,stout=1){const Q=BUSTS;return new Rig3D(L,{own,bare:true,bold:Q.eyes&&{...RIG_WHOLE,gear:[stout,1,stout],haft:1,eyes:Q.eyes}})}
  static turned(a){return new THREE.Matrix4().makeRotationY(a)}
}

/* a look's head and shoulders: the map's own body (rig3d.js Rig3D, your hero's his own cut: own; a beast's: monsterrig3d.js
   beastRig), at ease and off its mount, turned. x, y, z, r: the middle of what its picture shows and half its side; faces: how
   squarely a person's head faces you (1: full) */
class BustModel extends StillModel{
  constructor(L,own){
    super();const T=THREE,Q=BUSTS,man=!L.beast,r=man?StillModel.man(L.mount?{...L,mount:null}:L,own):beastRig(L,{bare:true}),turn=StillModel.turned(man?Q.turn:Q.beast.face[L.beast]??Q.beast.turn),a=new T.Vector3(),W=new T.Matrix4(),
      at=j=>a.setFromMatrixPosition(W.multiplyMatrices(turn,j.matrixWorld)),long=man&&/^(pole|lance|heavy)$/.test(r.hold3);
    r.act('idle',man?Q.ease:0);if(man)r.head.rotation.y-=Q.turn*Q.look;
    // (a long weapon slung: his hands free of it)
    if(long){r.reach(r.arms[0],.05,.08,.25);if(!r.shield&&!r.flame&&!r.off)r.reach(r.arms[1],.05,.08,.25)}
    r.hip.updateMatrixWorld(true);
    // (what is on its head, and on what hangs from its head: a helm, its hair, a beast's jaw and horns; none of its own: all of it)
    const head=!man&&Q.beast.whole.includes(L.beast)?null:r.head||null,on=r.bones.map(j=>{for(let q=j;q;q=q.parent)if(q===head)return true;return !head}),p=this.add(r,turn,null,long?j=>j!==r.grip:null),B=this.box(p,j=>on[j]);
    this.z=B[4];
    if(man){
      // (from over his head to under his shoulders, his head's joint its middle across)
      const K=Q.man,k=L.size||1,low=(at(r.arms[0].upper).y+at(r.arms[1].upper).y)/2-K.chest*k,top=Math.min(B[3]+K.over*k,low+K.most*k);
      this.x=at(head).x;this.y=(top+low)/2;this.r=(top-low)/2;this.faces=W.elements[10];
      if(long)this.sling(r,B,top,Math.sign(at(r.arms[0].upper).x-this.x)||-1)
    }else{
      const K=Q.beast,w=Math.max(B[2]-B[0],B[3]-B[1])/2;this.r=w*(head?K.wide:K.all);this.x=(B[0]+B[2])/2-(head?K.back*this.r:0);this.y=(B[1]+B[3])/2
    }
    this.done()
  }
  /* his long weapon on his back (BUSTS.slung): its head up on the side s of his own (B its box), its top under the frame's; a great
     sword hilt up, as one is worn */
  sling(r,B,top,s){
    const T=THREE,S=BUSTS.slung,g=r.grip,u=g.userData,i=r.bones.indexOf(g),down=r.weapon==='great',J=r.joints,P=r.points;let hi=-9e9,lo=9e9,wide=0;
    for(let k=0;k<P.length/3;k++)if(J[k*4]===i){const y=P[k*3+1]-u.y;hi=Math.max(hi,y);lo=Math.min(lo,y)}
    const end=down?-lo:hi;
    // (how far its head reaches in toward his: of its top, what the frame shows)
    for(let k=0;k<P.length/3;k++)if(J[k*4]===i){const y=(P[k*3+1]-u.y)*(down?-1:1);if(y>end-4)wide=Math.max(wide,-(P[k*3+2]-u.z)*Math.sin(S.turn))}
    const x=Math.min(Math.abs((s>0?B[2]:B[0])-this.x)+S.out+wide,this.r-.5),
      M=new T.Matrix4().makeTranslation(this.x+s*x,top-S.over,this.z-S.back).multiply(new T.Matrix4().makeRotationZ(-s*S.lean)).multiply(new T.Matrix4().makeRotationY(s*S.turn)).multiply(new T.Matrix4().makeTranslation(0,-end,0));
    if(down)M.multiply(new T.Matrix4().makeRotationX(Math.PI));M.multiply(new T.Matrix4().makeTranslation(-u.x,-u.y,-u.z));this.add(r,null,()=>M,j=>j===g)
  }
}

/* all of a look, standing: a man at his ease, his weapon in his hand; a rider in his saddle, his mount under him (beast3d.js ride) */
class WholeModel extends StillModel{
  constructor(L,own){
    super();const T=THREE,Q=BUSTS.whole,man=!L.beast,up=man&&L.mount,turn=StillModel.turned(up||!man?BUSTS.beast.turn:Q.turn);let B;
    if(up){
      const m=beastRig(mountLook(L),{bare:true});m.act('idle',0);m.hip.updateMatrixWorld(true);B=this.box(this.add(m,turn));
      const r=StillModel.man(L,own);r.act('seat',0);r.straddle();r.hip.updateMatrixWorld(true);
      const e=m.seat.matrixWorld.elements,h=r.hip.matrixWorld.elements,C=this.box(this.add(r,turn.clone().multiply(new T.Matrix4().makeTranslation(e[12]-h[12],e[13]-h[13],e[14]-h[14]))));
      B=[Math.min(B[0],C[0]),Math.min(B[1],C[1]),Math.max(B[2],C[2]),Math.max(B[3],C[3]),B[4]]
    }else{
      const r=man?StillModel.man(L,own):beastRig(L,{bare:true});r.act('idle',man?BUSTS.ease:0);r.hip.updateMatrixWorld(true);B=this.box(this.add(r,turn))
    }
    this.fit(B,BUSTS.shots[WholeModel.shot(L)].wide,up?Q.ride:man?Q.foot:0,Q.under);this.done()
  }
  // (which shape its picture is: a rider's and a beast's square)
  static shot(L){return L.beast||L.mount?'ride':'whole'}
  // (its frame: its feet under clear of the bottom, least px high at least, all of it in)
  fit(B,wide,least,under){const h=Math.max(least,B[3]-Math.min(0,B[1])+under*2,(B[2]-B[0]+under*2)/wide);this.ry=h/2;this.rx=h*wide/2;this.x=(B[0]+B[2])/2;this.y=Math.min(0,B[1])-under+h/2;this.z=B[4]}
}

// a look's weapon alone, leant, its flat to you
class ArmsModel extends StillModel{
  constructor(L){
    super();const T=THREE,Q=BUSTS.arms,r=StillModel.man({...L,mount:null,shield:null},false,Q.stout),g=r.grip,u=g.userData,M=new T.Matrix4().makeRotationZ(-Q.lean).multiply(new T.Matrix4().makeRotationY(Math.PI/2)).multiply(new T.Matrix4().makeTranslation(-u.x,-u.y,-u.z));
    r.hip.updateMatrixWorld(true);const B=this.box(this.add(r,null,()=>M,j=>j===g)),wide=BUSTS.shots.arms.wide,c=Q.clear;
    this.ry=Math.max(B[3]-B[1]+c*2,(B[2]-B[0]+c*2)/wide)/2;this.rx=this.ry*wide;this.x=(B[0]+B[2])/2;this.y=(B[1]+B[3])/2;this.z=B[4];this.done()
  }
}

/* one look's picture: key (all that shapes its model), L its look, own (your hero's own cut), old() today's picture.
   url: the picture made, px a side; want: the size its box asks (0: not seen on the page yet); stand: its blank's URL;
   fall: today's picture, once it is known it can have none; at: when it was last asked for or seen; n: its file's bytes;
   out: on the sheet or being made a file; seen: found on the page once; shot: which kind of picture (BUSTS.shots); sum: of one
   laid over itself (passes), what it is so far, n of them */
class Bust{
  constructor(key,L,own,old,shot='bust'){Object.assign(this,{key,L,own,old,shot,sum:null,url:'',px:0,want:0,stand:'',fall:null,at:0,n:0,out:false,seen:false,M:null,urls:[]})}
  // (the size taken next: its box's, or the table's for one not on the page)
  get size(){return BUSTS.shots[this.shot].px||this.want||Busts.sizeOf(BUSTS.box)}
  get wide(){return BUSTS.shots[this.shot].wide}
  // (its model made)
  model(){const s=this.shot;return s==='bust'?new BustModel(this.L,this.own):s==='arms'?new ArmsModel(this.L):s==='scene'?new PastScene(this.L):new WholeModel(this.L,this.own)}
  // (its model drawn in its box of the sheet: BakeView each)
  draw(r){const K=Busts.kit,M=this.M,cam=M.cam||K.cam;M.aim(cam,this.sum?.n||0);K.scene.add(M.mesh);try{M.ready?.(r);r.render(K.scene,cam)}finally{K.scene.remove(M.mesh)}}
  // (its box of the sheet's px (D, W wide, the bottom row first) brought down to the picture, on its cloth if it has one)
  cut(D,W,{x,y,w,h,px}){
    const S=this.sum,n=BUSTS.shots[this.shot].passes;if(S){const A=S.a;for(let j=0,i=0;j<h;j++)for(let o=((y+h-1-j)*W+x)*4,e=o+w*4;o<e;)A[i++]+=D[o++];if(++S.n<n)return null}
    const big=mkc(w,h,g=>{const im=g.createImageData(w,h);if(S)for(let i=0;i<S.a.length;i++)im.data[i]=S.a[i]/n;else for(let j=0;j<h;j++){const o=((y+h-1-j)*W+x)*4;im.data.set(D.subarray(o,o+w*4),j*w*4)}g.putImageData(im,0,0)});
    if(S)return big;const pw=Math.round(px*this.wide);
    return mkc(pw,px,g=>{if(BUSTS.shots[this.shot].cloth)Busts.cloth(g,px);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(big,0,0,pw,px)})
  }
  // (handed over: null, its shot was lost with the renderer: taken again)
  done(pic){Busts.outN--;if(!pic){this.out=false;Busts.wait.add(this);return}const px=pic.height;this.let();pic.toBlob(f=>{this.out=false;Busts.keep(this,f,px)},BUSTS.type,BUSTS.q)}
  // (its model let go: one laid over itself keeps its till the last)
  let(){if(this.M)this.M.free();this.M=this.sum=null}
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
  /* THE ENTRY. The picture of look L's model (L, a figure's sprite for its look, or L(): asked only while pictures are taken; own: your hero's own cut;
     shot: BUSTS.shots, 'whole' a rider's too), an <img>'s
     URL: the one made, else its blank, in whose place it comes once made. old(): today's picture, given whenever one cannot be */
  pic(L,old,own=false,shot='bust'){
    if(!this.on())return this.old(old);
    let b=null;try{if(typeof L==='function')L=L();if(L&&L.getContext)L=L.who;b=L&&this.of(L,!!own,old,shot)}catch(e){console.warn('Portraits: a look',e)}
    if(!b||b.fall!=null)return this.old(old);
    b.at=++this.clock;if(!b.url)this.fresh=true;return b.url||b.stand
  },
  // (a look's picture, begun the first time it is asked for; null: nothing of its kind has a model)
  of(L,own,old,shot='bust'){
    const s=shot==='whole'?WholeModel.shot(L):shot;let K=this.keys.get(L);if(!K)this.keys.set(L,K={});let k=K[s];if(k===undefined)k=K[s]=this.key(L,own,s);if(!k)return null;
    let b=this.all.get(k);if(!b){this.all.set(k,b=new Bust(k,L,own,old,s));this.urls.set(b.stand=URL.createObjectURL(this.blank(s)),b);b.urls.push(b.stand);this.wait.add(b)}
    return b
  },
  // (all that shapes its picture, in a word; '': it has no model)
  key(L,own,s){
    if(s==='scene')return 'S'+L.past+'|'+rigKey(L.who);if(!unitLooks(s==='ride'?L:L.mount?{...L,mount:null}:L))return '';
    const k=L.beast?'B'+beastKey(L):(own?'H':'M')+rigKey(L);return s==='bust'?k:s==='arms'?'A'+L.weapon+'|'+(L.weaponStyle||'')+'|'+(L.temper||0):'W'+k+(L.mount?'|'+beastKey(mountLook(L)):'')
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
      b.at=++this.clock;b.seen=true;const h=b.wide<1?img.clientHeight:Math.max(img.clientWidth,img.clientHeight),s=h?BUSTS.shots[b.shot].px||this.sizeOf(h):0;
      if(s>b.want)b.want=s;if(b.want>b.px&&!b.out)this.wait.add(b);
      const now=b.url||b.stand;if(src!==now){img.src=now;const m=img.closest('[style*="--pic"]');if(m)m.style.setProperty('--pic','url('+now+')')}// (--pic: the sheen's mask, style.css)
    }
  },
  // (a picture that was dropped, on the page again (a window's cards kept as they were written): begun again by what it was of)
  back(src){const g=this.gone.get(src);if(!g)return null;this.gone.delete(src);const b=this.of(g.L,g.own,g.old,g.shot);if(b){this.urls.set(src,b);b.urls.push(src)}return b},
  // (the cloth behind them, on a picture px a side)
  cloth(g,px){const [a,b]=BUSTS.back,q=g.createRadialGradient(px/2,px*.42,0,px/2,px*.42,px*.72);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,px,px)},
  // (the blank: the cloth and a head and shoulders on it; of all of him, a faint one standing; of a scene, its dusk; one file a shape for
  // all, each waiting picture a URL of its own to it)
  blank(s='bust'){
    const F=this.face||(this.face={});if(F[s])return F[s];const [a,b]=BUSTS.back,c=BUSTS.blank,Q=BUSTS.shots[s],h=64,w=Math.round(h*Q.wide*100)/100,svg=t=>new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+t+'</svg>'],{type:'image/svg+xml'});
    return F[s]=svg(Q.cloth||s==='scene'?'<defs><radialGradient id="g" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient></defs><rect width="'+w+'" height="64" fill="url(#g)"/>'+
        (s==='scene'?'':'<circle cx="32" cy="25" r="10" fill="'+c+'"/><path d="M11 64c0-13 9-21 21-21s21 8 21 21z" fill="'+c+'"/>')
      :s==='arms'?'':'<g fill="'+c+'" opacity=".5"><circle cx="'+w/2+'" cy="23" r="4"/><path d="M'+(w/2-7)+' 62v-26c0-6 14-6 14 0v26z"/></g>')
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
     batch at most; a model more is made only while the clock says so (until; one at least), a past's place over several such times (busy). Whether any was */
  shoot(V,until){
    const Q=BUSTS,S=this.stat,t0=performance.now(),cells=[];let x=0,y=0,row=0,top=0,more=false;this.gear();
    for(const b of [...this.wait].sort((a,b)=>b.seen-a.seen||b.at-a.at)){
      if(cells.length>=Q.batch||cells.length&&performance.now()>=until)break;
      const n=Q.shots[b.shot].passes,px=b.size,h=px*(n?1:Q.fine),w=Math.round(h*b.wide);if(x+w>V.W){x=0;y+=row;row=0}if(y+h>V.H)break;
      try{if(!b.M){b.M=b.model();S.build++;if(n)b.sum={n:0,a:new Uint32Array(w*h*4)}}
        if(b.M.busy?.(until)){more=true;break}}catch(e){console.warn('Portraits: a model',e);this.none(b);continue}
      cells.push({j:b,x,y,w,h,px});x+=w;row=Math.max(row,h);top=Math.max(top,y+h)
    }
    if(!cells.length){const d=performance.now()-t0;if(more){S.ms+=d;if(d>S.worst)S.worst=d}return more}
    try{V.each(cells,top);for(const {j} of cells){j.out=true;this.outN++;this.wait.delete(j)}S.shots++}
    finally{for(const {j} of cells)if(!j.sum)j.let()}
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
  forget(b,keep=true){b.let();this.all.delete(b.key);this.wait.delete(b);this.bytes-=b.n;
    for(const u of b.urls){this.urls.delete(u);URL.revokeObjectURL(u);if(keep)this.gone.set(u,b)}
    for(const u of this.gone.keys()){if(this.gone.size<=BUSTS.gone)break;this.gone.delete(u)}},
  // (one that can have no picture: today's from now on, and on the page where its blank stands)
  none(b){this.wait.delete(b);b.let();try{b.fall=this.old(b.old)||''}catch(e){b.fall=''}this.fresh=true},
  // (none can: every one waiting today's picture, on the page too; those made forgotten)
  fail(){for(const b of this.all.values())this.none(b);this.fresh=false;this.sweep();for(const b of [...this.all.values()])this.forget(b,false);this.gone.clear();this.outN=0},
  // (the renderer lost or made again (SpriteBake drop): its shots' pictures are asked again by their own done)
  drop(){this.kit=null;for(const b of this.all.values())b.let()},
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
