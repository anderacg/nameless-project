'use strict';
/* ---------- flags in the 3D view (the owner, 2026-12-22: "Can you make flag 3d?"): a pole stood in the scene with its cloth a real
   sheet, a game px a square, where the 2D view's picture of a flag stood on a card: the flags on a holding's roof, at a camp, a
   lair or a siege camp (structures.js drawFlag, render.js drawPoleBanner, by world3d.js World3D.flag), on an arena's sand and wall
   (scenes3d.js), and the ones men carry (unit3d.js Units3D.flag: marchgear.js). The cloth is cut as the 2D cloth is (sprites.js
   bannerRows, bannerDevice: a banner's swallow tail, a rag's torn foot, a pennant's taper; its device's dots in its field), in three
   parts of one sheet: its field (tinted its colour, as the 2D cloth shades it: PX.ramp), its device (tinted its ink: devInk) and
   its gilt (a trade flag's coin, a hung banner's trim and fringe); lit, shadowed and veiled as every model is (props3d.js
   PropInstances3D), its folds shaded by the sun itself. It waves through FLAGS3D.frames shapes made once each, every flag on the
   same one (so a kind of flag is one draw whatever its count); a planted flag flies down the wind (trees3d.js Wind3D), off it by
   its seed so a town's flags are not all edge on at once, and veers; a carried one trails behind its man. An outpost's standard
   is its own model (outposts3d.js); the banners over a fight's groups and a pack's marker are marks, not things: models of their
   own kind (Standards3D, below) ---------- */
/* FLAGS3D, the one table. on: flags as models (off: the pictures again); frames, beat: a wave's shapes and the seconds each shows;
   pole: its radius, sides, darker foot (px), its knob's and a spear head's profile ([up, radius]) and a crossbar's thickness; wave:
   a flown cloth's, amp px to a side at its fly, waves along it, sag px its fly droops, lift px it flutters up and down; swing: px
   a hung banner's foot swings; shade: its top row, its field and its foot row (the 2D cloth's lit hem and shaded foot), ink2 a
   device's second ink against its first; fold: a flown cloth's folds, lit and dark past at of its wave's slope; faces: a cloth's two sides, px each
   stands off its middle and its normal's up and out; turn: rad a planted flag stands off the wind by its seed; veer, veerT: rad it swings
   about that and the seconds of a swing; show: the least share of its width a cloth shows the camera (0: flown as it falls);
   worn: a carried flag's pole (the owner, 2026-12-24: "Can you reduce the pole size of the flag holding or attached to the unit"): w its
   thickness of a planted one's, thin the least of it; clear: the px his cloth's foot flies over his shoulders, his pole no longer than
   that asks; spear: the share a flag spear keeps of what the 2D view draws it longer by;
   thin: the least a pole is across, of its own px; held: a flag spear in a marcher's hand, lean rad forward, grip the share of it under
   his hand, head px its cloth hangs under its point */
const FLAGS3D={on:true,frames:8,beat:.11,
  pole:{r:.5,sides:6,foot:3,knob:[[0,.6],[.5,1],[1.3,.8],[2,.1]],head:[[0,.55],[.6,.85],[3,.05]],bar:.7},
  wave:{amp:1.5,waves:1.1,sag:1.2,lift:.35},swing:.9,
  shade:{top:0xf4f1ee,field:0xdcd8d4,foot:0xb6b0ab,ink2:0xc8bca8},fold:{at:.45,lit:1.08,dark:.84},faces:[.03,.94,.34],
  turn:.45,veer:.16,veerT:5.5,show:.55,thin:.8,worn:{w:.55,thin:.45,clear:5,spear:.5},held:{lean:.5,grip:.3,head:4}};

// A flag's parts, each about its own hanging point: a pole from its foot, a cloth from its top corner at the pole (+X its fly).
class FlagModel3D extends TimberModel3D{
  constructor(){super(0);const hex=c=>parseInt(c.slice(1),16);this.oak=PPAL.wood.map(hex);this.gilt=PPAL.gold.map(hex);this.steel=PPAL.iron.map(hex)}
  shaft(y,h){
    const Q=FLAGS3D.pole,W=this.oak,f=Math.min(Q.foot,h/3);
    this.lathe(0,y,0,[[0,Q.r],[f,Q.r]],[W[2],W[1],W[2],W[3]],Q.sides);
    this.lathe(0,y+f,0,[[0,Q.r],[h-f,Q.r]],[W[1],W[0],W[1],W[2]],Q.sides)
  }
  // (a pole h px tall, a gilt knob on it)
  pole(h){const G=this.gilt;this.shaft(0,h);this.lathe(0,h,0,FLAGS3D.pole.knob,[G[1],G[0],G[1],G[2]],FLAGS3D.pole.sides)}
  // (a flag's spear, h px long, held at its grip: a steel head on it)
  spear(h){const S=this.steel,y=-h*FLAGS3D.held.grip;this.shaft(y,h);this.lathe(0,y+h,0,FLAGS3D.pole.head,[S[1],S[0],S[1],S[2]],4)}
  // (a hung banner's crossbar out from its pole over a cloth w px wide, a gilt knob at its end)
  bar(w){const b=FLAGS3D.pole.bar,l=w+1.5;this.box(l/2,-b/2,0,l,b,b,this.oak[1]);this.box(l+.3,-b,0,.9,2*b,2*b,this.gilt[1])}
  // (a shape's cells, [column, row, part, colour]; part 0 its field, 1 its device's ink, 2 its gilt)
  cells(S){
    const A=FLAGS3D.shade,G=this.gilt,{k,cw,ch}=S,out=[],field=(r,foot)=>r===0?A.top:foot?A.foot:A.field;
    if(k==='hang'){
      // (marchgear.js hangBackFlag: a gold trim at its sides and foot, its device inside, a fringe under it)
      const T=BANNER_DEV[S.dev],F=T&&devFit(T,cw,ch-1);
      for(let r=0;r<ch;r++)for(let i=0;i<cw;i++){
        const edge=i===0||i===cw-1||r===ch-1,c=!edge&&F&&T[r-F[1]]?.[i-F[0]];
        out.push(edge?[i,r,2,r===ch-1||i===cw-1?G[2]:G[1]]:c&&c!=='.'?[i,r,1,c==='x'?A.ink2:0xffffff]:[i,r,0,field(r,r>=ch-3)])
      }
      for(let i=0;i<cw;i+=2)out.push([i,ch,2,G[1]]);
      return out
    }
    const V=bannerDevice({k,dev:S.dev,col:'#808080'},cw,ch,{dev:S.at}),ink={w:[1,0xffffff],x:[1,A.ink2],g:[2,G[1]],f:[2,0xfff2a0]};
    if(k==='trade'){ink.w=[2,G[0]];ink.x=[2,G[2]]}
    for(let i=0;i<cw;i++)for(const [r0,r1] of bannerRows(k,i,cw,ch,0,S.notch))for(let r=r0;r<=r1;r++){
      const c=V&&V.T[r-V.r0]?.[i-V.i0],d=c&&ink[c];
      out.push(d?[i,r,d[0],d[1]]:[i,r,0,field(r,r===r1)])
    }
    return out
  }
  // (one part of a shape's cloth in its wave's shape f: flown, its fly waving more the farther from the pole; hung, its foot swinging)
  cloth(S,part,f){
    const W=FLAGS3D.wave,a=2*Math.PI*f/FLAGS3D.frames,x0=FLAGS3D.pole.r,{cw,ch}=S;
    const at=S.k==='hang'?(i,r)=>[x0+i,-r,FLAGS3D.swing*(r/ch)**2*Math.sin(a)]
      :(i,r)=>{const u=i/cw,w=2*Math.PI*W.waves*u-a;return[x0+i,-r-W.sag*u*u+W.lift*u*Math.sin(w+1.2),W.amp*u*Math.sin(w)]};
    // (a flown field's folds in three tones by its wave, as the 2D cloth's (sprites.js bannerCloth), deeper to its fly; its device flat)
    const T=FLAGS3D.fold,fold=i=>{const u=(i+.5)/cw,v=Math.cos(2*Math.PI*W.waves*u-a)*Math.min(1,2*u);return v>T.at?T.lit:v<-T.at?T.dark:1};
    const tone=(c,k)=>k===1?c:(Math.min(255,(c>>16)*k)<<16)|(Math.min(255,(c>>8&255)*k)<<8)|Math.min(255,(c&255)*k);
    for(const [i,r,p,c] of this.cells(S))if(p===part){const q=[at(i,r),at(i+1,r),at(i+1,r+1),at(i,r+1)],col=part||S.k==='hang'?c:tone(c,fold(i));this.face(col,q);this.face(col,q.slice().reverse())}
  }
  // (a cloth's faces lit alike: each side a sheet of its own a hair to its side (FLAGS3D.faces), its normals up and a little out, so
  //  the sun lights a flag as it does the ground whichever way it flies: one sheet's far side stood in its own shade, a realm's
  //  colours dull from half the compass)
  sheet(){
    const g=this.geometry(),P=g.attributes.position,N=g.attributes.normal,[off,up,out]=FLAGS3D.faces;
    for(let i=0;i<P.count;i++){const s=N.getZ(i)<0?-1:1;P.setZ(i,P.getZ(i)+s*off);N.setXYZ(i,0,up,s*out)}
    return g
  }
}

// A scene's flags, each part an instance (unit3d.js Units3D owns its scene's: flags).
class Flags3D extends PropInstances3D{
  constructor(V,scene,U,cam=V.cam){super(V,scene,U);this.V=V;this.cam=cam;this.tint=new THREE.Color();this.tilt=new THREE.Matrix4();this.shapes=new Map();this.inks=new Map();this.t=0;this.f=0;this.worn=false}
  // (t: the clock its flags wave by, seconds)
  begin(t=performance.now()/1000){super.begin();this.t=t;this.f=reducedMotion()?0:Math.floor(t/FLAGS3D.beat)%FLAGS3D.frames}
  // (a man's own flag throws no long shadow while the people's stay under their feet (World3D rounds): its parts apart, '~' their last)
  put(key,...c){super.put(this.worn?key+'|~':key,...c)}
  build(key){const g=this.part(key);g.noShadow=key.endsWith('|~');return g}
  part(key){
    const [part,a,f]=key.split('|'),m=new FlagModel3D();
    if(part==='pole'||part==='spear'||part==='bar'){m[part](+a);return{geo:m.geometry(),mat:this.solid}}
    m.cloth(this.shapes.get(a).S,+part,+f);return{geo:m.sheet(),mat:this.solid}
  }
  // (a banner b ({k, col, dev}) in sizes Q (sprites.js BANNER, marchgear.js BATTLE_BANNER; hung: Q.hang's): the shape its cloth is
  //  cut to, kept: S for its cells, whether it has ink and gilt, its parts' names by wave shape)
  shape(b,Q,hung){
    const [cw,ch]=hung?[Q.hang.w,Q.hang.h]:Q.cloth[b.k]||Q.cloth.banner,k=hung?'hang':b.k,dev=BANNER_DEV[b.dev]?b.dev:'',key=[k,cw,ch,Q.notch||3,Q.dev??'',dev].join();
    let s=this.shapes.get(key);
    if(!s){const S={k,cw,ch,notch:Q.notch||3,at:Q.dev,dev},C=new FlagModel3D().cells(S);this.shapes.set(key,s={key,S,ink:C.some(c=>c[2]===1),gilt:C.some(c=>c[2]===2),keys:[]})}
    return s
  }
  // (a field's colour and its device's ink, as the instances' tints: [r, g, b, r, g, b])
  ink(col){let c=this.inks.get(col);if(!c){const T=this.tint;this.inks.set(col,c=[...T.set(PX.ramp(col)[1]).toArray(),...T.set(devInk(col).D[0]).toArray()])}return c}
  // (the way a cloth flies, a, turned no nearer the camera's line of sight than shows FLAGS3D.show of its width: a flag flown
  //  straight at you or away is a sliver, its colours and device unread)
  shown(a){
    const m=FLAGS3D.show,e=this.cam?.matrixWorld.elements,l=e?Math.hypot(e[0],e[2]):0;if(!m||!l)return a;
    const rx=e[0]/l,rz=e[2]/l,fx=Math.cos(a),fz=-Math.sin(a),across=fx*rx+fz*rz;if(Math.abs(across)>=m)return a;
    const along=-fx*rz+fz*rx,p=across<0?-m:m,q=(along<0?-1:1)*Math.sqrt(1-m*m);
    return Math.atan2(-(p*rz+q*rx),p*rx-q*rz)
  }
  // (a pole's part, never thinner than FLAGS3D.thin of itself: a map marcher's is half a px across, lost between the picture's px)
  post(key,x,y,z,k,a,w=Math.max(k,FLAGS3D.thin)){this.add(key,x,y,z,w,a,k)}
  // (how thick a carried flag's pole is, its man k px a px)
  static worn(k){const W=FLAGS3D.worn;return Math.max(k*W.w,W.thin)}
  // (how tall a back flag's pole stands, its cloth ch px)
  static back(Q,ch,hung){const {h,up}=Q.back;return Math.min(h,Math.ceil(up+1+(hung?1+FLAGS3D.pole.bar:0)+ch+FLAGS3D.worn.clear))}
  // (a cloth of shape s, its top corner hung at (x, y, z), k px a px, flown to a)
  cloth(s,col,x,y,z,k,a){
    const c=this.ink(col),K=s.keys[this.f]||(s.keys[this.f]=[0,1,2].map(p=>p+'|'+s.key+'|'+this.f));
    this.add(K[0],x,y,z,k,a,k,c[0],c[1],c[2]);
    if(s.ink)this.add(K[1],x,y,z,k,a,k,c[3],c[4],c[5]);
    if(s.gilt)this.add(K[2],x,y,z,k,a,k)
  }
  // (a flag planted, its pole's foot at (x, y, z) and pole px tall: its cloth flown down the wind)
  plant(b,Q,pole,x,y,z,seed=0,k=1){
    const F=FLAGS3D,down=this.V.wind?.air.value.y<0?Math.PI:0,veer=reducedMotion()?0:F.veer*Math.sin(this.t*2*Math.PI/F.veerT+seed);
    this.post('pole|'+pole,x,y,z,k,0);
    this.cloth(this.shape(b,Q),b.col,x,y+(pole-1)*k,z,k,this.shown(down+(hs(seed|0,3,811)-.5)*2*F.turn+veer))
  }
  // (a banner hung from a crossbar on a pole planted at (x, y, z), its cloth turned to the camera as far as it must be read)
  stand(b,Q,pole,x,y,z,k=1){
    const a=this.shown(0),up=y+(pole-1)*k;
    this.post('pole|'+pole,x,y,z,k,0);
    this.add('bar|'+Q.hang.w,x,up,z,k,a,k);
    this.cloth(this.shape(b,Q,true),b.col,x,up-FLAGS3D.pole.bar*k,z,k,a)
  }
  // (a flag at a man's back, his shoulders at (x, y, z), he k px a px and facing dir: its pole up from under them (Q.back, back), a
  //  realm's banner hung from a crossbar (Q.hang), any other flown behind him; the px its top stands over his shoulders)
  carry(b,Q,x,y,z,k,dir){
    const {up}=Q.back,a=this.shown(Math.PI-dir),y0=y-up*k,hung=b.k==='banner'&&Q.hang.on,s=this.shape(b,Q,hung),h=Flags3D.back(Q,s.S.ch,hung);this.worn=World3D.rounds();
    this.post('pole|'+h,x,y0,z,k,a,Flags3D.worn(k));
    if(hung)this.add('bar|'+Q.hang.w,x,y0+(h-1)*k,z,k,a,k);
    this.cloth(s,b.col,x,y0+(h-1)*k-(hung?FLAGS3D.pole.bar*k:0),z,k,a);this.worn=false;
    return(h-up+2)*k
  }
  // (a flag on a spear of its own, len px long, in a marcher's hand at (x, y, z): leaned forward, its cloth under its head and
  //  trailing behind him; the px its head stands over his hand)
  hold(b,Q,x,y,z,k,dir,len,foot=null){
    // (foot: it stands on the ground there, upright, his hand on it: rig3d.js plant)
    const H=FLAGS3D.held,lean=foot==null?H.lean:0,y0=y;if(foot!=null)y=foot+len*H.grip*k;
    const a=Math.PI-dir,up=len*(1-H.grip),c=Math.cos(lean),s=Math.sin(lean),at=(up-H.head)*k,w=Flags3D.worn(k);this.worn=World3D.rounds();
    this.matrix.makeRotationY(a).multiply(this.tilt.makeRotationZ(lean)).scale(this.scale.set(w,k,w)).setPosition(x,y,z);
    this.put('spear|'+len);
    this.cloth(this.shape(b,Q),b.col,x+Math.cos(dir)*s*at,y+c*at,z+Math.sin(dir)*s*at,k,this.shown(a));this.worn=false;
    return c*up*k+y-y0
  }
}

/* ---------- the standards in the 3D view (the owner, 2026-12-22: "Make the order and party banners 3d too"): the banner over each
   group of a fight (ui/moraleicons.js drawUnitIcons, drawFogGhosts) and the marker over a pack of beasts on the map (render.js
   drawBanner1) as models, where a picture was laid over the finished view: a brass pole with its finial, a crossbar with a knob at
   each end and the cloth hung from it, a real sheet that swings at its foot and bellies out, the 2D banner's own cloth painted on
   it (moraleicons.js flagCloth: its side's colours, its edge, trim and fringe, its kind's icon); a pack's a plate on a pin. They
   are marks still: each stands upright where its picture stood, as large on the screen at any zoom or tilt, turned to the camera
   (the owner, 2026-12-14: "make them face to camera the same as hud"), unlit, so night does not hide it, and drawn after the scene
   over a depth cleared (Standards3D raise), so no tree or wall hides what you tap, the later put over the earlier as the pictures
   were. Its health bar, its badges and its taps are the 2D view's own, where they were ---------- */
/* STANDARDS3D, their table. on: as models (off: the pictures again); frames, beat: a hung cloth's swing in shapes and the seconds
   each shows; px: its sheet's px an art px; pad: art px of clear sheet round its picture; gap, strip: art px clear under it, then
   of plain sheet (what the model's other parts are coloured from: white, a pin's its pack's colour); cloth: cut the squares its
   sheet is cut in across and down, off px it hangs before its top, swing px its foot swings, bow px its middle bellies out, fold
   px its folds stand at its foot and folds how many run across it, sun the way its light comes, dim its shade turned from it
   and lit what the light adds; pole: its radius, sides, the px it stands behind
   its cloth (clear of its swing), over its top and under its foot, its finial's profile ([up, radius]); bar: px over the cloth
   and behind it, its thickness, its end knobs' size; brass: a pole's colours round it (its middle to the one who looks, its right, its back, its left); pin: a plate deep px
   thick on a stem [across, down], shade its sides against its face; cut: the least of a sheet's px shown; keep: sheets kept;
   most: standards put before they are raised */
const STANDARDS3D={on:true,frames:8,beat:.15,px:4,pad:1,gap:2,strip:6,
  cloth:{cut:[6,6],off:.2,swing:.8,bow:.5,fold:.55,folds:1.25,sun:[-.45,.6,.66],dim:.42,lit:.86},
  pole:{r:.5,sides:6,back:2,over:4,under:4.5,knob:[[0,.35],[.35,.85],[1.05,.7],[1.6,.08]]},bar:{up:1.5,back:.9,w:.75,knob:1.25},
  brass:[0xc9a45c,0x8c6634,0x6c4e2d,0xf2d38b],pin:{deep:1.2,stem:[1,2],shade:0xb4b4b4},cut:.35,keep:96,most:160,
  drop:{flag:1.5,pin:0}};// (drop: art px a kind's picture reaches under its own height: a banner's bowed foot and fringe)

// A standard's parts in its picture's px about its top middle (+X right, +Y up, +Z to the one who looks), each corner with its
// place on the standard's sheet: its cloth's or its plate's own, any other part's the sheet's plain strip.
class StandardModel3D extends TimberModel3D{
  constructor(w,h,drop){
    super(0);const Q=STANDARDS3D;
    this.w=w;this.h=h;this.drop=drop;this.st=[];this.W=w+2*Q.pad;this.H=Q.pad+h+drop+Q.gap+Q.strip;this.plain=[.5,Q.strip/2/this.H]
  }
  face(rgb,P,tile,uv){super.face(rgb,P);for(let j=0;j<P.length;j++)this.st.push(...(uv?uv[j]:this.plain))}
  geometry(){const g=super.geometry();g.setAttribute('uv',new THREE.Float32BufferAttribute(this.st,2));return g}
  // (the sheet's point for the picture's (x, y), y down from its top)
  at(x,y){return[(x+STANDARDS3D.pad)/this.W,1-(y+STANDARDS3D.pad)/this.H]}
  // (a group's banner: its pole behind its cloth from its finial down, its crossbar and knobs, its cloth in shape f of its swing)
  flag(f){
    const Q=STANDARDS3D,{w,h}=this,B=Q.brass,P=Q.pole,low=-(h+P.under);
    this.lathe(0,low,-P.back,[[0,P.r],[P.over-low,P.r]],B,P.sides);
    this.lathe(0,P.over,-P.back,P.knob,B,P.sides);
    this.beam([-w/2,Q.bar.up,-Q.bar.back],[w/2,Q.bar.up,-Q.bar.back],Q.bar.w,B[0]);
    for(const s of [-1,1])this.box(s*w/2,Q.bar.up-Q.bar.knob/2,-Q.bar.back,Q.bar.knob,Q.bar.knob,Q.bar.knob,B[3]);
    this.cloth(f)
  }
  // (its cloth, the sheet's picture on a net of squares: flat at its top, its foot swung to and fro and its middle bellied out,
  //  each square shaded as it meets the light)
  cloth(f){
    const Q=STANDARDS3D,C=Q.cloth,[nx,ny]=C.cut,{w,h}=this,a=2*Math.PI*f/Q.frames,x0=-Q.pad,x1=w+Q.pad,y0=-Q.pad,y1=h+this.drop;
    const z=(x,y)=>{const v=Math.max(0,y/h),u=x/w;return C.off+C.swing*v*v*Math.sin(a)+C.bow*v*Math.max(0,1-(2*u-1)**2)+C.fold*v*Math.sin(2*Math.PI*C.folds*u-a)};
    const at=(i,j)=>{const x=x0+(x1-x0)*i/nx,y=y0+(y1-y0)*j/ny;return{p:[x-w/2,-y,z(x,y)],st:this.at(x,y)}};
    const tone=(a,b,c)=>{
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const s=(n[2]<0?-1:1)/(Math.hypot(...n)||1),d=s*(n[0]*C.sun[0]+n[1]*C.sun[1]+n[2]*C.sun[2]),g=Math.round(255*Math.min(1,C.dim+C.lit*Math.max(0,d)));
      return g<<16|g<<8|g
    };
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
      this.face(tone(q[0].p,q[3].p,q[1].p),q.map(c=>c.p),0,q.map(c=>c.st))
    }
  }
  // (a pack's marker: a plate, its picture on its face, on a short pin)
  pin(){
    const Q=STANDARDS3D.pin,{w,h}=this,d=Q.deep,z=d/2+.02,[sw,sh]=Q.stem;
    this.box(0,-h,0,w,h,d,Q.shade);
    this.face(0xffffff,[[-w/2,0,z],[w/2,0,z],[w/2,-h,z],[-w/2,-h,z]],0,[this.at(0,0),this.at(w,0),this.at(w,h),this.at(0,h)]);
    this.box(0,-h-sh,0,sw,sh,sw,0xffffff)
  }
}

// The standards put since the last were raised, each a mesh of its own (world3d.js World3D standard, raise).
class Standards3D{
  constructor(V){
    const T=THREE;
    this.V=V;this.scene=new T.Scene();this.pool=[];this.n=0;this.t=0;this.cam=null;this.shapes=new Map();this.sheets=new Map();
    this.pv=new T.Matrix4();this.p=new T.Vector3();this.s=new T.Vector3()
  }
  // (a look's shape, w by h art px of its kind, in shape f of its swing: made once)
  shape(L,f){
    const key=L.kind+'|'+L.w+'|'+L.h+'|'+f;let g=this.shapes.get(key);
    if(!g){const m=new StandardModel3D(L.w,L.h,STANDARDS3D.drop[L.kind]);m[L.kind](f);this.shapes.set(key,g=m.geometry())}
    return g
  }
  // (a look's sheet: its picture painted by the look itself (paint: false while a part of it is not loaded yet, painted again a
  //  while later then), the plain strip under it)
  sheet(L){
    const Q=STANDARDS3D;let t=this.sheets.get(L.key);
    if(t&&(t.whole||--t.wait>0))return t.tex;
    const W=L.w+2*Q.pad,H=Q.pad+L.h+Q.drop[L.kind]+Q.gap+Q.strip,c=t?t.tex.image:document.createElement('canvas');
    if(!t){
      c.width=Math.ceil(W*Q.px);c.height=Math.ceil(H*Q.px);
      const x=new THREE.Texture(c);x.colorSpace=THREE.SRGBColorSpace;x.magFilter=THREE.LinearFilter;x.minFilter=THREE.LinearMipmapLinearFilter;
      this.sheets.set(L.key,t={tex:x});
      if(this.sheets.size>Q.keep){const [k,old]=this.sheets.entries().next().value;old.tex.dispose();this.sheets.delete(k)}
    }
    const g=c.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.save();g.scale(c.width/W,c.height/H);
    g.fillStyle=L.strip||'#fff';g.fillRect(0,H-Q.strip,W,Q.strip);g.translate(Q.pad,Q.pad);
    try{t.whole=L.paint(g)!==false}finally{g.restore()}
    t.wait=30;t.tex.needsUpdate=true;return t.tex
  }
  mesh(i){
    let m=this.pool[i];
    if(!m){
      const T=THREE;
      m=this.pool[i]=new T.Mesh(undefined,new T.MeshBasicMaterial({vertexColors:true,transparent:true,alphaTest:STANDARDS3D.cut,side:T.DoubleSide}));
      m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=i;m.onBeforeRender=r=>r.clearDepth();this.scene.add(m)
    }
    return m
  }
  // (a standard in look L ({kind, w, h, key, paint, strip}) seen by camera cam on a screen w by h px, its picture's own corner
  //  shown at (sx, sy) of it and k px an art px, a its share shown; seed: what sets its swing apart from the next one's)
  put(cam,w,h,sx,sy,k,L,a=1,seed=0){
    const Q=STANDARDS3D,e=cam.matrixWorld.elements,l=Math.hypot(e[0],e[2]);if(!l)return false;
    // (the px a scene px shows, across the screen along the camera's right, and up it a height)
    const E=this.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements,rx=e[0]/l,rz=e[2]/l,across=w/2*(E[0]*rx+E[8]*rz),up=h/2*E[5];
    if(!(across>0)||!(up>0)||this.n>=Q.most)return false;
    if(!this.n)this.t=performance.now()/1000;
    const m=this.mesh(this.n++),f=L.kind!=='flag'||reducedMotion()?0:(Math.floor(this.t/Q.beat)+(seed|0))%Q.frames;
    m.geometry=this.shape(L,f);m.material.map=this.sheet(L);m.material.opacity=a;this.cam=cam;
    this.p.set(2*(sx+L.w/2*k)/w-1,1-2*sy/h,0).unproject(cam);
    m.matrix.makeRotationY(Math.atan2(-rz,rx)).scale(this.s.set(k/across,k/up,k/across)).setPosition(this.p);m.matrixWorldNeedsUpdate=true;
    return true
  }
  // (those put, drawn over the scene as it stands on the view's canvas, each over a depth cleared, the later over the earlier;
  //  how many)
  raise(){
    const n=this.n,r=this.V.r,was=r.autoClear;this.n=0;
    if(!n||!this.cam)return 0;
    for(let i=0;i<this.pool.length;i++)this.pool[i].visible=i<n;
    r.autoClear=false;
    try{this.V.draw(this.scene,this.cam)}finally{r.autoClear=was}
    return n
  }
}
