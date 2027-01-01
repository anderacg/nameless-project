'use strict';
/* ---------- the mini games' close-ups (ui/knack.js; the owner, 2027-01-01: "Go all"): each a small 3D place made as a past's is
   (gfx/pastscenes.js PastSet: the map's own models, its sheet, its people's rigs), drawn over the whole screen on the map's own canvas and
   renderer, so no second one is ever held; made when its game opens, let go when it ends. Each reads its game and moves its parts: nothing of
   the game's own is settled here. Measured as the pasts are: a man is 8.2 high.
   KNACK3D: fov; man: a figure's px to a unit; scenes: at, the middle of what is to be seen, from, the way to the eye, view, how wide and
   high it is; sun: [way round, height (degrees), colour, strength]; air: [light from above, from below, a fill from the eye]; fog: [from, how
   thick, its colour]; lamps: [x, y, z, colour, strength, reach], three at most. ---------- */
const KNACK3D={fov:26,man:.49,
  scenes:{
    lock:{at:[0,0,0],from:[.1,.05,1],view:[12.5,15],sun:[-35,35,'#ffc890',.5],air:['#5c6280','#3a2c26',.34],fog:[60,.01,'#0b0a10'],lamps:[[-6.5,6,6,'#ffc084',4.4,34],[7,-5,7,'#5f78b8',1,40]]},
    bars:{at:[0,5,-1],from:[0,.06,1],view:[11.5,12.5],sun:[-30,40,'#9fb0e0',.3],air:['#4c5478','#2c2422',.3],fog:[26,.014,'#08080d'],lamps:[[4.6,9,-7.4,'#ffa04c',6.5,40],[-3,8,7,'#6a82c4',1.2,50]]},
    keys:{at:[0,4.6,-1],from:[0,.05,1],view:[12,12],sun:[-30,40,'#9fb0e0',.3],air:['#4c5478','#2c2422',.3],fog:[26,.014,'#08080d'],lamps:[[-3.4,9.6,-7.4,'#ffa04c',6.5,40],[3,7,7,'#7a90cc',1.5,50]]},
    trap:{at:[0,.5,0],from:[.06,.16,1],view:[13,14],sun:[40,50,'#cfe0ff',.9],air:['#6a7a98','#3c3630',.32],fog:[50,.012,'#0d0f14'],lamps:[[-6,7,7,'#ffb060',3.6,40]]},
    iron:{at:[.6,4.6,0],from:[.1,.16,1],view:[14,13],sun:[60,35,'#b8c8ff',.45],air:['#5a5c78','#3a2a22',.3],fog:[46,.012,'#0c0a0d'],lamps:[[-6.4,4.6,-3.4,'#ff8a34',7,40],[2.4,5.6,2.2,'#ff9a40',1,12]]},
    horse:{at:[0,6.6,0],from:[.14,.1,1],view:[19,17],sun:[-50,38,'#ffe6b4',2.1],air:['#9fc0e6','#6c5f3c',.3],fog:[70,.008,'#b9d2e4'],lamps:[],sky:['#6fa6dc','#a9cfec','#e6f0ee'],ground:['#7f9a40','#8eaa4a','#6f8a38','#a2b058']},
    arm:{at:[0,6.1,0],from:[.02,.1,1],view:[14.5,11.5],sun:[-40,30,'#ffcf9a',.35],air:['#5e5670','#3a2a22',.32],fog:[50,.012,'#0e0a0c'],lamps:[[-4.5,11,5,'#ffcf98',4,44],[7.5,6,-5.6,'#ff9c54',3.6,30]]},
    dice:{at:[0,.4,-.3],from:[0,1.05,1],view:[12.5,12],sun:[-40,50,'#ffcf9a',.5],air:['#6a6078','#3a2a22',.3],fog:[50,.012,'#0e0a0c'],lamps:[[-6.2,5,-3.4,'#ffb258',5.2,36],[6,7,5,'#ffc890',1.6,50]]}
  }};

// its small things, a past's own kit and a few shapes round an axis that looks at you (z)
class KnackSet extends PastSet{
  constructor(S){super({hills:0,path:null,ground:[],eye:[0,8,40],fov:30,...S},'human')}
  // rings along z: [[z, r]…], its colours round it; tile, tint: a sheet's stuff on it instead
  drum(x,y,profile,cols,n=14,tile=null,end=true){const ring=([z,r])=>Array.from({length:n},(_,i)=>{const t=Math.PI*2*(i+.5)/n;return[x+r*Math.cos(t),y+r*Math.sin(t),z]}),uv=(a,b)=>[[a,.9],[b,.9],[b,.1],[a,.1]];let a;
    for(const q of profile){const b=ring(q);if(a)for(let i=0;i<n;i++){const j=(i+1)%n,u=(i%3)*.3;tile==null?this.face(cols[i%cols.length],[a[i],a[j],b[j],b[i]]):this.face(cols[i%cols.length],[a[i],a[j],b[j],b[i]],tile,uv(u,u+.3))}a=b}
    if(end)tile==null?this.face(cols[0],a):this.face(cols[0],a,tile,a.map(([p,q])=>[.5+.48*(p-x)/(profile[profile.length-1][1]||1),.5+.48*(q-y)/(profile[profile.length-1][1]||1)]))}
  // a round rod from a to b, its ends' half widths
  rod(a,b,r,R=r,cols=[0x8d8f9c,0x6c6e7c,0x555764,0x767886],n=7){const T=THREE,u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u).normalize(),e=(Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).cross(d).normalize(),f=d.clone().cross(e),
      ring=(p,k)=>Array.from({length:n},(_,i)=>{const t=Math.PI*2*i/n;return p.clone().addScaledVector(e,k*Math.cos(t)).addScaledVector(f,k*Math.sin(t)).toArray()}),A=ring(u,r),B=ring(v,R);this.belt(A,B,cols);this.face(cols[0],A.reverse());this.face(cols[0],B)}
  path3(P,r,cols){for(let i=1;i<P.length;i++)this.rod(P[i-1],P[i],r,r,cols)}
  // boards side by side, each its own tone, its grain and its nails; flat to you; up: they stand
  boards(x,y,z,w,h,n,up=true,seed=1){const C=[0x9a6840,0x85532f,0xa87448,0x74472a,0x92603a],s=(up?w:h)/n;
    for(let i=0;i<n;i++){const c=C[Math.floor(hs(i,seed,971)*C.length)],d=.5+.12*hs(i,seed,972),u=(up?x-w/2:y-h/2)+s*(i+.5);up?this.stone(u,y-h/2,z,s*.95,h,d,0,15,c):this.stone(x,u-s/2,z,w,s*.95,d,0,15,c);
      const k=this.tint.setHex(c).multiplyScalar(.62).getHex(),l=this.tint.setHex(c).multiplyScalar(1.22).getHex();
      for(let j=0;j<4;j++){const a=s*(hs(i,j,973+seed)-.5)*.76,L=(up?h:w)*(.24+.4*hs(i,j,974)),b=((up?h:w)-L)*(hs(i,j,975+seed)-.5);up?this.box(u+a,y+b-L/2,z+d/2+.005,.045,L,.03,j%3?k:l):this.box(x+b,u+a,z+d/2+.005,L,.045,.03,j%3?k:l)}
      if(hs(i,seed,976)<.5){const a=(up?h:w)*(hs(i,seed,977)-.5)*.7;this.drum(up?u:x+a,up?y+a:u,[[z+d/2,.2],[z+d/2+.03,.12]],[k,0x3a2114],7)}}}
  // beaten iron, flat to you at z, half w by half h, its corners cut by c: a face to each blow of the hammer
  hammered(x,y,z,w,h,c,C=[0xa6a8bc,0x9496aa,0xb2b4c6,0x888a9e],step=.72){const nx=Math.round(2*w/step),ny=Math.round(2*h/step),at=(i,j)=>{let u=-w+2*w*i/nx,v=-h+2*h*j/ny;const e=i%nx===0||j%ny===0;if(!e){u+=.34*step*(hs(i,j,991)-.5);v+=.34*step*(hs(i,j,992)-.5)}const o=Math.abs(u)+Math.abs(v)-(w+h-c);if(o>0){u-=Math.sign(u)*o/2;v-=Math.sign(v)*o/2}return[x+u,y+v,z+(e||o>0?0:.1*(hs(i,j,993)-.35))]};
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=at(i,j),b=at(i+1,j),d=at(i+1,j+1),e=at(i,j+1),k=C[Math.floor(hs(i,j,994)*C.length)];hs(i,j,995)<.5?(this.face(k,[a,b,d]),this.face(k,[a,d,e])):(this.face(k,[a,b,e]),this.face(k,[b,d,e]))}}
  // an iron strap with its rivets, flat to you
  strap(x,y,z,w,h){this.stone(x,y-h/2,z,w,h,.34,0,1,0x7c7c8e);const along=w>h,n=Math.max(2,Math.round((along?w:h)/2.2));for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*(along?w:h);this.drum(along?x+u:x,along?y:y+u,[[z+.16,.27],[z+.3,.24],[z+.38,.11]],[0xa4a6b8,0x8a8ca0,0x6a6c80,0x9a9cb0],8)}}
  // a mug, a candle in its dish, lit
  mug(x,y,z,k=1){const [d,o,g]=this.wood;this.lathe(x,y,z,[[0,.62*k],[1.5*k,.56*k],[1.56*k,.6*k],[1.62*k,.48*k]],[o,g,o,d],9);for(const u of [.3,1.15])this.lathe(x,y+u*k,z,[[0,.645*k],[.14*k,.64*k]],[this.iron,0x6a6268],9);this.path3([[x+.56*k,y+1.3*k,z],[x+1.05*k,y+1.2*k,z],[x+1.05*k,y+.5*k,z],[x+.6*k,y+.35*k,z]],.09*k,[o,g,d])}
  candle(x,y,z,k=1){this.lathe(x,y,z,[[0,.8*k],[.14*k,.9*k]],[0xb08a3a,0x8a6a28],9);this.lathe(x,y+.1*k,z,[[0,.34*k],[1.5*k,.29*k],[1.62*k,.14*k]],[0xf4ead2,0xe2d4b0,0xf0e4c4],8);this.lit(x,y+1.75*k,z,.16*k,.46*k,.16*k,0xffe0a0);return[x,y+2*k,z]}
  // a torch on the wall: its bracket, its head
  torch(x,y,z){this.stone(x,y-1.1,z-.3,.7,1.3,.3,0,1,0x74748a);this.rod([x,y-.8,z-.1],[x,y+.3,z+1],.2,.26,[0x7a5230,0x5c3a20,0x8a6038]);this.rod([x,y+.2,z+.9],[x,y+.7,z+1.35],.42,.5,[0x3a2a22,0x5a3c28,0x2c201c]);return[x,y+1.3,z+1.4]}
}

/* a body that moves: a rig (a person's or a beast's) posed anew each time, its corners and the way they face laid as a still one's are
   (busts.js StillModel lay) */
class KnackMan{
  constructor(sc,L,own=false,k=KNACK3D.man){this.r=L.beast?beastRig(L,{bare:true}):StillModel.man(L,own);this.k=k;const T=THREE,n=this.r.points.length/3,g=this.geo=new T.BufferGeometry(),at=a=>new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',at());g.setAttribute('normal',at());g.setAttribute('color',new T.BufferAttribute(Float32Array.from(this.r.colors),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
    const m=this.mesh=new T.Mesh(g,sc.plain());m.frustumCulled=false;m.scale.setScalar(k);sc.geos.push(g);this.base=new T.Matrix4()}
  // (clip at t; more(rig): what it does besides; base: where its feet are, in its own px)
  pose(clip,t,more,base=this.base){const r=this.r;r.act(clip,t);more?.(r);r.hip.updateMatrixWorld(true);const g=this.geo.attributes;StillModel.lay(r,base,null,null,g.position.array,g.normal.array);g.position.needsUpdate=g.normal.needsUpdate=true}
  // (a joint's place in the scene's measure, under its mesh)
  joint(b){const p=new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(this.base);return this.mesh.localToWorld(p)}
}

class Knack3D{
  constructor(q){
    const T=THREE,S=this.S=KNACK3D.scenes[q.kind],C=v=>new T.Color(v),[az,el,sun,k]=S.sun,a=az*Math.PI/180,e=el*Math.PI/180;this.q=q;this.mats=[];this.geos=[];this.maps=[];this.t=0;this.still=reducedMotion();
    const lamps=this.lamps=[0,1,2].map(i=>S.lamps[i]||[0,-99,0,'#000',0,1]);
    this.u={sun:{value:new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))},sunC:{value:C(sun).multiplyScalar(k)},up:{value:C(S.air[0])},low:{value:C(S.air[1])},fill:{value:S.air[2]},fogC:{value:C(S.fog[2])},fog:{value:new T.Vector2(S.fog[0],S.fog[1])},
      lampP:{value:lamps.map(l=>new T.Vector4(l[0],l[1],l[2],l[5]))},lampC:{value:lamps.map(l=>C(l[3]).multiplyScalar(l[4]))},eye:{value:new T.Vector3()},shM:{value:new T.Matrix4()},shT:{value:null},shK:{value:0}};
    this.scene=new T.Scene();this.scene.background=C(S.fog[2]);this.cam=new T.PerspectiveCamera(KNACK3D.fov,1,1,400);this.dir=new T.Vector3(...S.from).normalize();
    this.sheet=this.stuff(this.tex(PropArt3D.sheet()));this.build(q);this.fit();this.sync(q,0)}
  // (a texture of this scene's own, let go with it; the sheet's stuff; a plain one for bodies)
  tex(c){const t=View3D.prototype.tex(c);this.maps.push(t);return t}
  stuff(map,glow=null,tinted=true){return PastScene.prototype.stuff.call(this,map,glow,tinted)}
  plain(){return this.skin||(this.skin=PastScene.prototype.stuff.call(this,PastScene.prototype.white.call(this),null,true))}
  // a part of it: fn builds it in a set of its own round its own middle; where it stands; what it hangs from
  part(fn,at=[0,0,0],on=this.scene){const s=new KnackSet(this.S);fn(s);const g=s.geometry(),m=new THREE.Mesh(g,this.sheet);this.geos.push(g);m.frustumCulled=false;m.position.set(...at);on.add(m);return m}
  man(L,own,k){const m=new KnackMan(this,L,own,k);this.scene.add(m.mesh);return m}
  // a light's halo, r its half size
  glow(x,y,z,r,col,k=1,on=this.scene){const T=THREE,b=new T.PlaneGeometry(2,2),c=new T.Color(col).multiplyScalar(k),n=new Float32Array(12);for(let i=0;i<4;i++)n.set([c.r,c.g,c.b],i*3);b.setAttribute('color',new T.BufferAttribute(n,3));b.setAttribute('uv',new T.Float32BufferAttribute([-1,1,1,1,-1,-1,1,-1],2));
    const m=this.halo||(this.halo=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:PAST_GLSL.glowV,fragmentShader:PAST_GLSL.glowF}));if(!this.mats.includes(m))this.mats.push(m);this.geos.push(b);
    const q=new T.Mesh(b,m);q.frustumCulled=false;q.renderOrder=9;q.position.set(x,y,z);q.scale.setScalar(r);q.userData.r=r;on.add(q);(this.halos||(this.halos=[])).push(q);return q}
  // (a flame's: its halo and its lamp waver a little; slow, and never under reduced motion)
  waver(i,h,k=.07){if(this.still)return;const w=1+k*(Math.sin(this.t*7.3+i)+.6*Math.sin(this.t*12.7+i*2));if(h)h.scale.setScalar(h.userData.r*w);const l=this.lamps[i];if(l)this.u.lampC.value[i].set(l[3]).multiplyScalar(l[4]*w)}
  // the camera so that what is to be seen fills the clear part of the screen, between its heading and its buttons
  fit(){const c=World3D.V.cv,W=c.clientWidth||innerWidth,H=c.clientHeight||innerHeight,b=this.q.el?.querySelector('.kn-stage').getBoundingClientRect(),r=c.getBoundingClientRect(),s=b&&b.height>40?b:{left:r.left,top:r.top,width:W,height:H},key=[W,H,s.top,s.height,s.width].join();
    if(key===this.at)return;this.at=key;const [vw,vh]=this.S.view,px=Math.min(s.width/vw,s.height/vh),d=H/(2*Math.tan(KNACK3D.fov*Math.PI/360)*px),C=this.cam,m=new THREE.Vector3(...this.S.at);this.ppu=px;
    C.aspect=W/H;C.position.copy(m).addScaledVector(this.dir,d);C.lookAt(m);C.far=d+300;C.setViewOffset(W,H,W/2-(s.left-r.left+s.width/2),H/2-(s.top-r.top+s.height/2),W,H);C.updateMatrixWorld(true);this.u.eye.value.copy(C.position);this.far=d;
    this.u.fog.value.x=this.S.fog[0]+d-20;for(const h of this.halos||[])h.quaternion.copy(C.quaternion)}
  draw(dt){const V=World3D.V;this.t+=dt;V.fit();this.fit();this.sync(this.q,dt);const r=V.r;r.setRenderTarget(null);r.render(this.scene,this.cam)}
  build(){}
  sync(){}
  free(){for(const g of this.geos)g.dispose();for(const m of this.mats)m.dispose();for(const t of this.maps)t.dispose()}
  static ease(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
}
const KNACK_STEEL=[0xc4c8d6,0xa6aabc,0x8a8ea2,0xb2b6c8,0x989cb0],KNACK_BRASS=[0xe6bf66,0xc99c44,0xa87a30,0xd8ae54,0xb88a3a];

// a lock in a cell's door or a chest's front: its plate, its plug that turns, your pick and the bar that turns it
class LockScene extends Knack3D{
  build(q){const chest=q.o.look?.lock==='chest';
    this.part(s=>{s.boards(0,0,-.55,26,34,chest?8:7,!chest,chest?4:2);if(chest){s.strap(-7.6,0,-.1,2,34);s.strap(7.6,0,-.1,2,34);s.box(0,6.2,-.28,26,.16,.3,0x1c100a);s.stone(0,6.4,-.3,26,.5,.7,0,15,0xb07c4c)}else{s.strap(0,8.6,-.1,26,1.7);s.strap(0,-8.6,-.1,26,1.7)}
      // the plate: cut corners, its rim, four rivets; the drum the plug turns in
      const P=(w,h,c,z)=>[[-w,-h+c],[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c]].map(([x,y])=>[x,y,z]),a=P(4.1,5.2,1.2,-.3),b=P(4.1,5.2,1.2,.1),c=P(3.8,4.9,1.1,.3);
      s.belt(a,b,[0x6c6e80,0x585a6c]);s.belt(b,c,KNACK_STEEL);s.hammered(0,0,.3,3.8,4.9,1.1);
      for(const [x,y] of [[-2.9,-3.9],[2.9,-3.9],[-2.9,3.9],[2.9,3.9]])s.drum(x,y,[[.3,.42],[.5,.38],[.62,.18]],KNACK_STEEL,9);
      for(const y of [-3.1,3.1])s.box(0,y-.05,.31,4.4,.1,.05,0x565868);
      s.drum(0,0,[[.3,2.35],[.62,2.3],[.78,2.05],[.62,1.75],[.5,1.7]],KNACK_BRASS,20,null,false);
      // (a mark on the drum for where it opens: a quarter turn on)
      s.drum(2.02,0,[[.7,.2],[.86,.14]],[0xfff0c0,0xe6bf66],7)});
    // the plug and its keyhole, a lip round it, dark and deep inside
    this.plug=this.part(s=>{s.drum(0,0,[[.3,1.68],[.66,1.66],[.74,1.56]],KNACK_BRASS,20,1);const H=(k,z)=>{const P=[];for(let i=0;i<=10;i++){const t=-.9+i/10*(Math.PI+1.8);P.push([k*.5*Math.cos(t),.42+k*.5*Math.sin(t),z])}P.push([-k*.4,-.95*k,z],[k*.4,-.95*k,z]);return P};
      s.belt(H(1.3,.74),H(1.18,.9),[0xf0cf80,0xc99c44]);s.belt(H(1.18,.9),H(1,.76),[0x7a5a20,0x5c4218]);s.face(0x120c08,H(1,.765));s.face(0x2c2014,H(.72,.77));s.drum(0,1.32,[[.74,.16],[.84,.1]],[0xfff0c0,0xe6bf66],7)});
    this.pick=this.part(s=>{s.path3([[0,.1,.2],[0,.25,.95],[0,.6,1.35],[0,6.4,2.5]],.13,KNACK_STEEL);s.path3([[0,6.2,2.46],[0,8.6,2.94]],.3,[0x8a5a34,0x6c4226,0xa06c40]);for(const y of [6.5,7.4,8.3])s.rod([0,y,2.5+(y-6.2)*.2],[0,y+.2,2.54+(y-6.2)*.2],.36,.36,KNACK_BRASS)},[0,.3,0]);
    this.bar=this.part(s=>{s.path3([[0,-.5,.3],[0,-.6,1.15],[0,-6.6,2]],.19,[0x9a9cae,0x7c7e92,0x62647a]);s.path3([[0,-6.4,1.97],[0,-7.6,2.2]],.3,[0x6c6e80,0x8a8ca0])});
    if(chest)return;const [x,y,z]=this.lamps[0];this.h=this.glow(x-1,y+2.6,z-5,4,'#ff9c44',.5)}
  sync(q,dt){const j=q.stuck&&q.held&&!this.still?.05*Math.sin(this.t*71):0,turn=-q.turn*Math.PI/2;this.plug.rotation.z=turn+j*.5;this.bar.rotation.z=turn-.42+j*.4;const gone=q.snap>0||q.over&&!q.over.won&&!q.picks,u=gone?(q.over?Math.min(1,(q.t-q.over.at)*2):1-q.snap*2):0;
    this.pick.rotation.z=-q.aim*1.25+turn*.16+j*1.4*(1+q.strain)-u*.9;this.pick.position.y=.3-u*u*9;this.pick.rotation.x=q.strain*.1;this.waver(0,this.h,.04)}
}

// a cell looked out of: its bars, the passage and its torch; what is beyond it is the game's own (cell)
class CellScene extends Knack3D{
  cell(torch,skip=-1){
    this.part(s=>{
      s.wall(-20,-9,20,-9,2,()=>26,{seed:21,moss:.25,course:1.5,len:2.9});for(let i=0;i<9;i++)for(let j=0;j<4;j++)s.stone(-16+i*4+(j%2)*1.6,-.5,-7.6+j*2.1,3.9,.5,2.02,0,0,[0xb0aca8,0xc4c0ba,0xa09c9a][(i+j*2)%3]);
      // (the cell's own stones round its opening)
      for(const d of [-1,1])for(let j=-6;j<14;j++)s.stone(d*(8.1+(Math.abs(j)%2)*.3),-1.4+j*1.9,1.2,3.4,1.84,3,0,hs(j,d+2,981)<.3?9:0,[0xd0ccc8,0xe2deda,0xbcb8b6][(j+d+19)%3]);
      for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=-9+i*3+(j%2)*1.4;s.stone(x,-2.2-j*1.95,1.4,2.94,1.9,3.6,0,(i+j*2)%4?0:9,[0xd8d4d0,0xc4c0bc,0xb6b2ae][(i+j)%3]);s.stone(x,12.3+j*2.05,1.2,2.94,2,3,0,0,[0xbcb8b6,0xa8a4a2][(i+j)%2])}
      for(const y of [1.2,10.4])s.stone(0,y,.9,13.4,.55,.9,0,1,0x80808f);
      this.bars.forEach((x,i)=>{if(i!==skip)s.lathe(x,-.4,.9,[[0,.34],[6,.31],[13,.34]],[0x8a8ca0,0x6c6e82,0x565868,0x7a7c90,0x9c9eb2],9)});
      const [x,y]=torch;this.fire=s.torch(x,y,-8)});
    const [x,y,z]=this.fire;this.h=this.glow(x,y+.5,z+.4,3.6,'#ff9a3c',.85);this.h2=this.glow(x,y+.2,z+.5,1.15,'#ffe0a0',1)}
  // who stands or walks out there (o.look.guard: his look; a plain soldier else)
  guardOut(q){return this.guard=this.man(q.o.look?.guard||lookOf('hum_foot',0,false,3))}
  out(){this.waver(0,this.h);if(this.h2&&!this.still)this.h2.scale.setScalar(1.15*(1+.1*Math.sin(this.t*9)))}
}
class BarsScene extends CellScene{
  get bars(){return [-5.1,-2.6,0,2.6,5.1]}
  build(q){this.cell([5.2,8.6],2);const B=[0x8a8ca0,0x6c6e82,0x565868,0x7a7c90,0x9c9eb2],[lo,hi]=this.cutAt=[3.1,9.2];
    this.part(s=>{s.lathe(0,-.4,.9,[[0,.34],[lo+.35,.32]],B,9);s.lathe(0,hi,.9,[[0,.32],[4,.34]],B,9)});
    this.mid=this.part(s=>s.lathe(0,0,0,[[0,.32],[hi-lo,.32]],B,9),[0,lo,.9]);
    // the cut: bright metal round it, as deep as you are through
    this.cut=this.part(s=>s.lathe(0,-.11,0,[[0,.3],[.11,.37],[.22,.3]],[0xf2f4ff,0xc8ccdc,0xe4e8f6],10),[0,lo,.9]);
    this.file=this.part(s=>{s.stone(0,-.2,0,6.4,.3,.62,0,1,0xc8ccdc);for(let i=0;i<14;i++)s.box(-2.9+i*.44,.1,.02,.1,.06,.6,0x6a6e82);s.rod([3.1,-.05,0],[3.9,-.05,0],.16,.2,KNACK_STEEL);s.rod([3.8,-.05,0],[6.6,-.05,0],.42,.5,[0x9a6840,0x7a4c2a,0xb07c4c,0x8a5a34])},[0,lo,1.35]);
    this.sparks=Array.from({length:5},()=>this.glow(0,lo,1.5,.16,'#ffc878',1));this.guardOut(q)}
  sync(q,dt){this.out();const on=q.held&&!q.over,lo=this.cutAt[0];this.go=(this.go||0)+(on?dt:0);const s=Math.sin(this.go*11);this.file.position.x=(on?s*1.5:.6)-.6;this.file.position.z=1.38-q.cut*.5;this.file.rotation.y=.16;this.file.rotation.z=.05;
    this.cut.scale.set(1+.05*q.cut,.4+q.cut,1+.05*q.cut);
    this.sparks.forEach((h,i)=>{const u=(this.go*2.3+i*.37)%1;h.visible=on&&!this.still;h.position.set((i-2)*.24*(1+u*2)+.2*s,lo-u*u*2.6,1.5+u*.8);h.scale.setScalar(.17*(1-u)+.02)});
    if(q.over?.won){const u=Knack3D.ease((q.t-q.over.at)*2.2);this.mid.rotation.z=u*.5;this.mid.rotation.x=u*.25;this.mid.position.set(u*1.4,lo-u*1.2,.9+u*1.5);this.file.position.y=lo-u*6}
    const h=q.head||0,w=(this.t/2.6)%1,up=q.over&&!q.over.won;this.guard.mesh.rotation.y=Math.PI*(1-.16*h)-(h>.6?(h-.6)*2.5*Math.PI*.72:0);this.guard.mesh.position.set(-2.1,0,-5.4);
    this.guard.pose(up?'guard':'idle',w,r=>{r.head.rotation.y-=Math.min(1,h*1.7)*(h>.6?.1:1)*.95})}
}
class KeysScene extends CellScene{
  get bars(){return [-5.3,-3,3,5.3]}
  build(q){this.cell([-3.4,8.8]);this.guardOut(q);
    this.ring=new THREE.Group();this.scene.add(this.ring);
    this.part(s=>{const P=Array.from({length:13},(_,i)=>{const t=i*Math.PI/6;return[.8*Math.sin(t),-.62+.8*Math.cos(t),0]});s.path3(P,.13,KNACK_BRASS);
      [[-.34,.2],[.02,-.1],[.36,.1]].forEach(([x,t],i)=>{const c=i===1?KNACK_BRASS:KNACK_STEEL,a=[x,-1.1,.1*(i-1)],b=[x+t,-2.9+.2*i,.1*(i-1)];s.path3([a,b],.11,c);s.drum(a[0],a[1]-.08,[[a[2]-.1,.3],[a[2]+.1,.3]],c,8);s.box(b[0]+.2,b[1]+.02,b[2],.42,.16,.14,c[1]);s.box(b[0]+.17,b[1]+.34,b[2],.34,.14,.14,c[2])})},[0,0,0],this.ring);
    this.h3=this.glow(0,-1.4,.3,2.2,'#ffe2a0',.3,this.ring);this.ring.scale.setScalar(1.12);
    this.hook=this.part(s=>{s.rod([.9,-4.4,6],[0,-.25,1.7],.3,.2,[0x9a6840,0x7a4c2a,0xb07c4c,0x8a5a34]);s.path3([[0,-.25,1.8],[0,.05,0],[0,.2,-.5],[0,.75,-.62],[0,.9,-.2]],.11,KNACK_STEEL);for(const u of [0,.08,.16])s.rod([.9*u,-.25-4.15*u,1.7+4.3*u],[.9*u+.03,-.38-4.15*u,1.84+4.3*u],.3,.3,[0xb49a6c,0x8a744c])},[0,3.5,1.2])}
  sync(q,dt){this.out();const go=q.rest<=0&&q.got==null&&!q.over,x=q.x*9.2,g=this.guard,dir=q.dir,won=q.got!=null||q.over?.won;
    // (he walks past close outside; the keys swing at his near hip)
    g.mesh.position.set(x+dir*-.55,0,-2.6);g.mesh.rotation.y=dir*Math.PI/2;const ph=(q.u*q.took*.95)%1,up=q.over&&!q.over.won;if(up)g.mesh.rotation.y=0;g.pose(up?'guard':go?'walk':'idle',go?ph:(this.t/2.6)%1);g.mesh.visible=q.rest<=0||won||!!up;
    const out=q.out==null?0:q.out<q.k.out?q.out/q.k.out:Math.max(0,1-(q.out-q.k.out)/.33),hz=1.9-3.3*Knack3D.ease(out);this.hook.position.set(.35,3.55+.12*Math.sin(this.t*1.7),hz);
    if(won){const u=Knack3D.ease((q.got||.5)*2);this.ring.position.set(.35,4.2+u*.4,-1.9+u*4);this.ring.rotation.z=.15*Math.sin(this.t*6);this.hook.position.z=-1.4+u*4;g.mesh.position.x=dir*(.6+(q.got||.5)*7)}
    else{this.ring.visible=g.mesh.visible;this.ring.position.set(x,4.05,-1.75);this.ring.rotation.z=.34*Math.sin(ph*Math.PI*4)-dir*.1}}
}

// a chest's trap: a dial of iron and brass, its needle, the safe part of it (green) that wanders, the spring under it and the dart it holds
class TrapScene extends Knack3D{
  static span=1.15;
  build(q){const W=TrapScene.span,arc=(s,a,b,r,R,z,c,n=18)=>{for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,p=(t,k,zz=z)=>[k*Math.sin(t),k*Math.cos(t),zz];s.face(c[i%c.length],[p(u,r),p(u,R),p(v,R),p(v,r)]);s.face(c[(i+1)%c.length],[p(u,R),p(u,R,z-.25),p(v,R,z-.25),p(v,R)])}};
    this.part(s=>{s.boards(0,0,-.55,26,34,8,false,6);s.strap(-7.9,0,-.1,1.8,34);s.strap(7.9,0,-.1,1.8,34);s.stone(0,-7,-.5,11.6,13.6,.9,0,1,0x8c8ca0);s.stone(0,-6.6,-.2,10.6,12.8,.45,0,1,0x62627a);
      for(const [x,y] of [[-5.1,-6.2],[5.1,-6.2],[-5.1,5.8],[5.1,5.8]])s.drum(x,y,[[-.05,.44],[.16,.4],[.28,.2]],KNACK_STEEL,9);
      arc(s,-W-.1,W+.1,5.4,6.35,.35,KNACK_BRASS,26);arc(s,-W,W,3.3,5.3,.2,[0xa23a26,0x8e2e20],26);for(let i=0;i<=12;i++){const t=-W+2*W*i/12,r=i%3?5.75:5.55;s.rod([r*Math.sin(t),r*Math.cos(t)-3.2+3.2,.42],[6.2*Math.sin(t),6.2*Math.cos(t),.42],.07,.07,[0x3a2a12,0x5a4218])}
      s.drum(4.1,-4.4,[[.1,1],[.5,.92],[.62,.7]],[0x2a2a34,0x3c3c4a],12);s.rod([4.1,-4.4,.5],[4.1,-4.4,1.5],.2,.02,KNACK_STEEL)},[0,-2.2,0]);
    this.band=this.part(s=>arc(s,-q.good*2*W,q.good*2*W,3.25,5.36,.34,[0x6fbf4a,0x58a83a,0x86d05c],8),[0,-2.2,0]);
    this.hand=this.part(s=>{s.drum(0,0,[[.3,.95],[.9,.9],[1.05,.62]],KNACK_BRASS,14);s.rod([0,-1.6,.85],[0,3.4,.85],.3,.17,[0xf6f8ff,0xd8dcec,0xb8bccc]);s.rod([0,3.3,.85],[0,5,.85],.34,.01,[0xfff4d0,0xffd98a])},[0,-2.2,0]);
    this.coil=this.part(s=>{const P=[];for(let i=0;i<=70;i++){const t=i*.6;P.push([.75*Math.cos(t),-i/70,.75*Math.sin(t)])}for(let i=1;i<P.length;i++)s.rod(P[i-1],P[i],.06,.06,KNACK_STEEL,5)},[-3.4,-4.4,.95]);this.coil.scale.y=3;
    this.foot=this.part(s=>{s.stone(0,-.3,0,2.3,.45,1.8,0,1,0xb0b4c6)},[-3.4,-8,.95])}
  sync(q){const W=TrapScene.span,j=!q.in&&q.strain>.35&&!this.still?.02*Math.sin(this.t*60)*q.strain:0,off=q.over&&!q.over.won;this.hand.rotation.z=-((q.n*2-1)*W)+j;this.band.rotation.z=-((q.mid*2-1)*W);const l=off?1.1:3.4-1.4*q.n;this.coil.scale.y=l;this.foot.position.y=-4.4-l;this.waver(0,null,.03)}
}

// a smithy: you at the anvil, the coals behind, the bar out of them white and cooling
class IronScene extends Knack3D{
  build(q){
    this.part(s=>{for(let i=0;i<11;i++)for(let j=0;j<12;j++)s.stone(-16+i*3.2+(j%2)*1.3,-.5,-9+j*2.8,3.1,.5,2.7,0,0,[0x9c948e,0xb0a8a0,0x8a827e][(i*2+j)%3]);
      s.wall(-18,-10,18,-10,2,()=>25,{seed:31,moss:0,course:1.5,len:2.8});
      // the hearth: its stones, its hood, coals
      for(const [x,z,w,d] of [[-9.6,-4.4,1.6,6],[-3.4,-4.4,1.6,6],[-6.5,-1.7,7.6,1.5]])for(let j=0;j<2;j++)s.stone(x,j*1.7,z,w-.06,1.64,d-.06,0,j%2?1:0,0xd0c6be);s.box(-6.5,2.5,-4.6,5.2,.3,5,0x241410);
      for(let i=0;i<30;i++){const x=-8.7+4.4*hs(i,1,991),z=-6.6+4.2*hs(i,2,991),r=.4+.35*hs(i,3,991);hs(i,4,991)<.6?s.lit(x,2.7,z,r,r*.8,r,[0xff7a24,0xff9c3a,0xe8521c][i%3]):s.box(x,2.75,z,r,r*.8,r,0x2c201e)}
      for(let j=0;j<9;j++){const u=Math.min(1,j/5),w=(7.4-4.4*u)/2,z=-1.9-2.6*u;for(let i=0;i<2;i++)s.stone(-6.5+(i-.5)*w,9.4+j*1.5,(z-8)/2,w-.06,1.44,z+8,0,j%3?0:1,[0xc4bab2,0xa89e98,0xd2c8c0][(i+j)%3])}s.box(-6.5,9.1,-1.8,7.8,.5,.4,s.iron);for(const x of [-9.6,-3.4])s.stone(x,3.4,-1.9,1,6.2,1,0,0,0xbcb2aa);
      // the anvil on its block, a tub, tongs on the wall
      const [dark,oak,gold]=s.wood;s.lathe(3,0,.6,[[0,1.95],[2.5,1.75]],[oak,gold,oak,dark,gold,oak],11);s.face(gold,Array.from({length:11},(_,i)=>{const t=-Math.PI*2*i/11;return[3+1.74*Math.cos(t),2.51,.6+1.74*Math.sin(t)]}),8,Array.from({length:11},(_,i)=>{const t=Math.PI*2*i/11;return[.5+.48*Math.cos(t),.5+.48*Math.sin(t)]}));
      s.stone(3,2.5,.6,2.3,.5,1.7,0,1,0x8c8ca0);s.stone(3,2.95,.6,1.2,.75,1,0,1,0x74748a);s.stone(3,3.65,.6,3.1,.95,1.5,0,1,0xa2a2b8);s.rod([4.5,4.25,.6],[6.1,4.4,.6],.52,.06,KNACK_STEEL,8);s.box(3,4.6,.6,2.9,.04,1.3,0xd6dae8);
      s.item(MarketModel3D,'barrel',9.4,-2.4,.82,0,0,1);s.lathe(8.2,0,2.8,[[0,1.5],[2.2,1.75],[2.25,1.55]],[oak,gold,dark],10);s.lathe(8.2,1.9,2.8,[[0,1.5],[.05,1.5]],[0x4a6a86,0x5c7e9a],10);
      for(const [x,l] of [[1.6,3.4],[3,4.2],[4.4,2.8]]){s.rod([x-.16,12,-8.8],[x+.1,12-l,-8.6],.11,.1,KNACK_STEEL);s.rod([x+.2,12,-8.8],[x-.06,12-l,-8.6],.11,.1,KNACK_STEEL)}s.box(3,12,-8.9,5.4,.5,.4,oak)});
    this.h=this.glow(-6.5,3.6,-3,4.6,'#ff7a28',.6);
    this.bar=this.part(s=>{s.stone(0,0,0,3.6,.34,.5,0,15,0xffffff)},[2.7,4.68,.6]);this.bh=this.glow(2.9,5,1.1,2.2,'#ff9030',1);this.tone=this.bar.geometry.attributes.color;this.base=Float32Array.from(this.tone.array);
    this.sp=Array.from({length:9},()=>this.glow(0,-50,0,.16,'#ffd080',1));
    const L=q.o.look?.hero||KnackPlay.hero();this.me=this.man({...L,mount:null,shield:null,weapon:'hammer'},true);this.me.mesh.position.set(-.55,0,-.2);this.me.mesh.rotation.y=1.25}
  // (the iron's own light: white, orange, red, dark)
  static heat(h){const P=[[0,[.12,.1,.11]],[.16,[.4,.05,.03]],[.34,[1.1,.16,.03]],[.5,[2.1,.62,.06]],[.68,[2.5,1.5,.34]],[1,[3,2.8,2.1]]];for(let i=1;i<P.length;i++)if(h<=P[i][0]){const u=(h-P[i-1][0])/(P[i][0]-P[i-1][0]);return P[i-1][1].map((v,k)=>v+(P[i][1][k]-v)*u)}return P[5][1]}
  sync(q){const c=IronScene.heat(q.heat),a=this.tone.array;for(let i=0;i<a.length;i+=3){a[i]=this.base[i]*c[0];a[i+1]=this.base[i+1]*c[1];a[i+2]=this.base[i+2]*c[2]}this.tone.needsUpdate=true;
    // (in the fire between blows: carried over to the coals and back)
    const F=q.k.fire,u=q.fire>0?Math.min(1,Math.min(F-q.fire,q.fire)/(F*.3)):0,e=Knack3D.ease(u);this.bar.position.set(2.7-9*e,4.68+1.6*Math.sin(Math.PI*e)-1.7*e,.6-3.4*e);this.bar.scale.y=1-.07*q.blows.length;this.bh.position.copy(this.bar.position);this.bh.position.z+=.6;this.bh.scale.setScalar(2.4*Math.min(1,q.heat*1.4)+.01);
    this.u.lampC.value[1].set('#ff9a40').multiplyScalar(3.4*q.heat);this.waver(0,this.h);
    const b=q.blow;// (his hammer waits raised; down at once, and up again; the swing's own clip between its top and where it meets the anvil)
    this.me.pose('atk:overhead',b==null?.172+(this.still?0:.001*Math.sin(this.t*2.6)):b<.1?.172+.02*(b/.1)**2:.192-.02*Knack3D.ease((b-.16)/.3));
    const s=b!=null&&b>.1?(b-.1)/.4:-1;this.sp.forEach((h,i)=>{const on=s>=0&&q.hit&&!this.still,w=i*.7+q.blows.length;h.visible=on;if(on){h.position.set(2.7+Math.cos(w)*s*(2+i%3),4.9+s*(2.2+i%4*.7)-s*s*5,1+Math.sin(w)*s*2);h.scale.setScalar(.2*(1-s)+.02)}})}
}

// a wild horse and you on its back, a fenced meadow round it
class HorseScene extends Knack3D{
  build(q){const S=this.S;this.scene.background=new THREE.Color(S.sky[1]);
    this.part(s=>{const C=S.ground.map(c=>new THREE.Color(c).getHex());for(let i=0;i<30;i++)for(let j=0;j<34;j++){const h=(a,b)=>.3*(hs(a,b,961)-.5),P=(a,b)=>[-60+a*4,h(a,b),46-b*4];s.face(C[Math.floor(hs(i,j,962)*C.length)],[P(i,j),P(i+1,j),P(i+1,j+1)]);s.face(C[Math.floor(hs(i,j,963)*C.length)],[P(i,j),P(i+1,j+1),P(i,j+1)])}
      s.fence(-26,-12,26,-14,5,4.6);s.fence(-26,-12,-30,12,5,4.6);s.fence(26,-14,31,12,5,4.6);s.item(CountryModel3D,'haystack',-15,-26,1,.3,0,1);
      for(let i=0;i<330;i++){const x=(hs(i,1,964)-.5)*46,z=34-hs(i,2,964)*62,k=.7+.8*hs(i,3,964);if(Math.hypot(x,z)<5)continue;for(let j=0;j<3;j++){const t=hs(i*3+j,1,965)*6.3;s.face(C[(i+j)%4],[[x-.1,0,z],[x+.1,0,z],[x+.4*Math.cos(t)*k,1.3*k,z+.3*Math.sin(t)*k]])}}
      for(let i=0;i<16;i++)s.put(new PlantModel3D('bush'),-44+i*6,-34-6*hs(i,1,966),1.1+.5*hs(i,2,966),i)});
    const H=q.o.look?.horse||{...KnackPlay.hero(),mount:'horse'},rider=q.o.look?.hero||KnackPlay.hero(),h=mountLook({...H,mount:H.mount||'horse'});this.body=new THREE.Group();this.scene.add(this.body);
    this.horse=new KnackMan(this,h);this.me=new KnackMan(this,{...rider,mount:null,shield:null,weapon:null},true);this.body.add(this.horse.mesh,this.me.mesh);this.y=0}
  sync(q,dt){const k=q.buck??9,jump=k<.55?Math.sin(Math.PI*k/.55):0,over=q.over,fall=over&&!over.won?Knack3D.ease((q.t-over.at)*1.8):0,calm=over?.won?Knack3D.ease((q.t-over.at)*1.2):0,gather=q.way&&q.due<q.k.tell?1:0,T=THREE;
    this.body.rotation.y=.62+(this.still?0:.1*Math.sin(this.t*.9));this.gz=(this.gz||0)+((gather?-.06:0)-(this.gz||0))*Math.min(1,dt*9);
    const clip=jump>.02?'rear':calm?'idle':'trot',t=jump>.02?.25+.45*jump:clip==='idle'?(this.t/3)%1:(this.t*1.1)%1,tip=q.b*.3*(1-fall);this.horse.pose(clip,Math.min(.999,t));this.horse.mesh.rotation.z=-tip*.5-(q.way||0)*gather*.12;this.horse.mesh.position.y=jump*1.1;
    this.horse.mesh.updateMatrixWorld(true);const r=this.horse.r,s=new T.Vector3().setFromMatrixPosition(r.seat.matrixWorld),hip=this.me.r.hip;
    this.me.pose('seat',(this.t/1.4)%1,R=>{R.straddle();R.body.rotation.z+=q.b*.62-(q.now_||0)*.3;R.body.rotation.x+=.1+jump*.35;R.head.rotation.z-=q.b*.3});
    const y0=new T.Vector3().setFromMatrixPosition(hip.matrixWorld);const m=this.me.mesh;m.position.copy(s).multiplyScalar(KNACK3D.man).add(this.horse.mesh.position).addScaledVector(y0,-KNACK3D.man);m.rotation.z=this.horse.mesh.rotation.z-q.b*.16;
    if(fall){const d=Math.sign(q.b)||1;m.position.x+=d*fall*6;m.position.y+=Math.sin(Math.PI*fall)*2.4-fall*5.6;m.rotation.z=-d*fall*1.5}}
}

// a tavern: what both of its games stand in
class TavernScene extends Knack3D{
  room(){this.part(s=>{const [dark,oak,gold]=s.wood;s.boards(0,10,-12,46,30,16,true,7);for(let i=0;i<14;i++)for(let j=0;j<3;j++)s.stone(-17+j*17+(i%2)*4,-.5,-10+i*2.6,16.9,.5,2.5,0,15,[0x6a4630,0x5a3a28,0x7a5236,0x644230][(i*3+j)%4]);for(const x of [-13,0,13])s.stone(x,-4,-11.3,1.5,25,1.4,0,15,0x5c3a22);s.stone(0,13.6,-11.2,44,1.3,1.2,0,15,0x6a4428);
      for(let i=0;i<4;i++){s.item(MarketModel3D,'barrel',-9+i*3.9,-9.4,.62,0,0,i%3)}s.box(7.4,8.6,-10.9,7,.4,1.8,oak);for(let i=0;i<4;i++)s.mug(5+i*1.6,9,-10.7,.7);
      // the fire on the far side
      s.stone(12,0,-9,1.4,8,3,0,0,0xc8beb4);s.stone(5.4,0,-9,1.4,8,3,0,0,0xbab0a8);s.stone(8.7,7.4,-9,8.4,1.4,3.2,0,0,0xd2c8be);s.box(8.7,0,-10.3,5.4,7.4,.3,0x1c1210);for(let i=0;i<3;i++)s.rod([6.8,.6+i*.5,-9+i*.4],[10.6,.7+i*.4,-8.6-i*.3],.4,.36,[0x5a3a24,0x3a241a,0x7a5030]);for(let i=0;i<7;i++)s.lit(7+i*.55,.3,-8.6,.5,.4,.5,[0xff8a30,0xe8581c][i%2])});
    this.h=this.glow(8.7,2.4,-7.4,4.2,'#ff8a34',.7)}
}
class ArmScene extends TavernScene{
  build(q){this.room();const [X,Y]=this.hub=[0,4.35];
    this.part(s=>{s.lathe(0,Y-.35,0,[[0,2.2],[.35,2.3]],[0x8a5a34,0x74482a,0xa06c40],18);s.face(0xffffff,Array.from({length:18},(_,i)=>{const t=-Math.PI*2*i/18;return[2.28*Math.cos(t),Y+.01,2.28*Math.sin(t)]}),8,Array.from({length:18},(_,i)=>{const t=Math.PI*2*i/18;return[.5+.48*Math.cos(t),.5+.48*Math.sin(t)]}));s.lathe(0,0,0,[[0,1.6],[.4,1.2],[1,.55],[3.5,.6],[4,1.4]],[0x74482a,0x8a5a34,0x5c3a22],9);
      s.mug(1.5,Y,-1.5,.6);this.wick=s.candle(-1.3,Y,-1.7,.6);for(const x of [-3.15,3.15]){s.lathe(x,0,-.2,[[0,1.3],[2.5,1.15]],[0x8a5a34,0x6a4428],9);s.face(0x7a5030,Array.from({length:9},(_,i)=>{const t=-Math.PI*2*i/9;return[x+1.14*Math.cos(t),2.51,-.2+1.14*Math.sin(t)]}))}});
    this.c=this.glow(this.wick[0],this.wick[1],this.wick[2]+.3,1.7,'#ffc470',.8);const own=q.o.look?.hero||KnackPlay.hero(),foe=q.o.look?.foe||lookOf('militia',1,false,5);
    this.me=this.man({...own,mount:null,shield:null,weapon:null},true);this.foe=this.man({...foe,mount:null,shield:null,weapon:null});this.me.mesh.position.set(-2.95,0,-.1);this.me.mesh.rotation.y=Math.PI/2;this.foe.mesh.position.set(2.95,0,-.1);this.foe.mesh.rotation.y=-Math.PI/2}
  // (sat on his stool, his knees bent, his feet before it; lean: toward the table)
  sat(m,lean,head){m.pose('idle',(this.t/2.8)%1,r=>{r.hip.rotation.set(0,0,0);r.hip.position.y=2.7/m.k;for(const l of r.legs){l.thigh.rotation.set(-1.42,-l.s*.22,0);l.shin.rotation.set(1.5,0,0);l.foot.rotation.set(0,0,0)}r.body.rotation.x+=lean;r.head.rotation.x=head;r.reach(r.arms[1],.5,.1,1.3)})}
  // (a's hand put at a place of the scene, his elbow bending as it must)
  grip(m,i,x,y,z){const r=m.r,A=r.arms[i],p=new THREE.Vector3(x,y,z);m.mesh.updateMatrixWorld(true);m.mesh.worldToLocal(p);r.hip.updateMatrixWorld(true);A.upper.parent.worldToLocal(p);p.sub(A.upper.position);r.limb(A.upper,A.elbow,A.hand,p.x,p.y,p.z,1)}
  sync(q){this.waver(1,this.h);const over=q.over,a=Math.max(-1,Math.min(1,over?(over.won?1:-1):q.a)),j=!this.still&&!over?.012*Math.sin(this.t*43)*(q.push?2:1):0,t=(a+j)*1.25,[X,Y]=this.hub,x=X+.3*Math.sin(t),y=Y+.35+1.45*Math.cos(t),z=.2+1.5*Math.sin(t);
    // (over the board their hands go down as they do: your way toward you who look on, his way from you)
    const lean=q.push?.14:0,his=q.is==='bear'?.14:-.02;
    this.sat(this.me,.2+lean,-.05);this.grip(this.me,0,x-.06,y,z);this.relay(this.me);
    this.sat(this.foe,.2+his,q.is==='tire'?.3:-.05);this.grip(this.foe,0,x+.06,y+.04,z);this.relay(this.foe)}
  relay(m){const r=m.r,g=m.geo.attributes;r.hip.updateMatrixWorld(true);StillModel.lay(r,m.base,null,null,g.position.array,g.normal.array)}
}
class DiceScene extends TavernScene{
  build(q){const E=.62;
    this.part(s=>{s.boards(0,0,0,34,64,22,false,8)});const top=this.scene.children[this.scene.children.length-1];top.rotation.x=-Math.PI/2;top.position.y=-.35;
    this.part(s=>{this.wick=s.candle(-4.6,0,-4.4,1);s.mug(4.9,0,-4.2,1);s.path3([[-6,.12,0],[-2,.1,.08],[2,.1,-.06],[6,.12,0]],.1,[0xb49a6c,0x8a744c]);for(const [x,z] of [[5.2,3.6],[5.7,4],[5,4.3],[-5.6,3.8],[-5.2,4.2]])s.lathe(x,0,z,[[0,.34],[.1,.34]],KNACK_BRASS,10)});
    this.c=this.glow(this.wick[0],this.wick[1]+.1,this.wick[2],2.2,'#ffc470',.9);
    // a die: bone or dark wood, its corners worn, its pips sunk; 1 up (+y), 2 to you (+z), 3 right (+x)
    const die=dark=>s=>{const c=dark?[0x6a3a26,0x7c4830,0x5a3020]:[0xf2e6cc,0xe6d6b4,0xfaf0dc],ink=dark?0xf0e0bc:0x2a1a14,e=E*.82,F=[[[0,1,0],[1,0,0],[0,0,-1],1],[[0,0,1],[1,0,0],[0,1,0],2],[[1,0,0],[0,0,-1],[0,1,0],3],[[-1,0,0],[0,0,1],[0,1,0],4],[[0,0,-1],[-1,0,0],[0,1,0],5],[[0,-1,0],[1,0,0],[0,0,1],6]],
        at=(n,u,v,a,b,d)=>[0,1,2].map(i=>n[i]*d+u[i]*a+v[i]*b);
      for(const [n,u,v,k] of F){s.face(c[k%3],[at(n,u,v,-e,-e,E),at(n,u,v,e,-e,E),at(n,u,v,e,e,E),at(n,u,v,-e,e,E)]);
        s.face(c[(k+1)%3],[at(n,u,v,e,-e,E),at(n,u,v,E,-e,e),at(n,u,v,E,e,e),at(n,u,v,e,e,E)]);s.face(c[(k+2)%3],[at(n,u,v,-e,e,E),at(n,u,v,e,e,E),at(n,u,v,e,E,e),at(n,u,v,-e,E,e)]);
        s.face(c[(k+1)%3],[at(n,u,v,-E,-e,e),at(n,u,v,-e,-e,E),at(n,u,v,-e,e,E),at(n,u,v,-E,e,e)]);s.face(c[(k+2)%3],[at(n,u,v,-e,-E,e),at(n,u,v,e,-E,e),at(n,u,v,e,-e,E),at(n,u,v,-e,-e,E)]);
        const g=.28,P={1:[[0,0]],2:[[-g,-g],[g,g]],3:[[-g,-g],[0,0],[g,g]],4:[[-g,-g],[g,-g],[-g,g],[g,g]],5:[[-g,-g],[g,-g],[0,0],[-g,g],[g,g]],6:[[-g,-g],[-g,0],[-g,g],[g,-g],[g,0],[g,g]]}[k];
        for(const [a,b] of P){const ring=(r,d)=>Array.from({length:7},(_,i)=>{const t=Math.PI*2*i/7;return at(n,u,v,a+r*Math.cos(t),b+r*Math.sin(t),d)});s.face(ink,ring(.115,E+.008))}}
      // (the corners)
      for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])s.face(c[1],[[x*E,y*e,z*e],[x*e,y*E,z*e],[x*e,y*e,z*E]])};
    this.dice=[0,1].map(o=>[0,1,2].map(i=>this.part(die(o===1),[0,-50,0])));
    this.marks=[0,1,2].map(()=>this.part(s=>{const P=Array.from({length:19},(_,i)=>{const t=i*Math.PI/9;return[1.05*Math.cos(t),.08,1.05*Math.sin(t)]});s.path3(P,.09,KNACK_BRASS)},[0,-50,0]))}
  static up=[null,[0,0],[-Math.PI/2,0],[0,Math.PI/2],[0,-Math.PI/2],[Math.PI/2,0],[Math.PI,0]];
  // (which of yours is at a place of the screen: [-1, 1] over the stage)
  pick(x,y){let b=-1,n=.5;const s=this.q.el.querySelector('.kn-stage').getBoundingClientRect(),c=World3D.V.cv.getBoundingClientRect();this.dice[0].forEach((d,i)=>{const p=d.position.clone().project(this.cam),X=c.left+(p.x+1)/2*c.width,Y=c.top+(1-p.y)/2*c.height,l=Math.hypot(X-(s.left+(x+1)/2*s.width),Y-(s.top+(y+1)/2*s.height));if(l<this.ppu*1.7&&l/this.ppu<n*4){n=l/this.ppu/4;b=i}});return b}
  sync(q,dt){this.waver(0,this.c,.05);const K=q.k.roll;
    [[q.mine,q.fresh,q.stage==='foe'&&q.turn===0||q.stage==='mine',0],[q.foe,q.foeFresh,q.turn>=1,1]].forEach(([D,fresh,mine,o])=>this.dice[o].forEach((m,i)=>{
      if(!D){m.position.y=-50;return}const was=o?this.fw||(this.fw=[]):this.mw||(this.mw=[]);if(fresh[i]&&was[i]?.D!==D){was[i]={D,t:this.t}}const u=this.still?1:was[i]?Math.min(1,(this.t-was[i].t)/(K*.92)):1,v=1-u,kept=o===0&&q.stage==='mine'&&q.keep[i];
      const X=(i-1)*2.9+.3*(hs(i,o,997)-.5),Z=(o?-2.3:2.2)+.5*(hs(i,o,998)-.5),s=o?-1:1;m.position.set(X+v*v*s*-5,.62+Math.abs(Math.cos(u*7.5))*v*v*3.4+(kept?.22:0),Z+v*v*s*4.5);
      const [rx,rz]=DiceScene.up[D[i]];m.quaternion.setFromEuler(new THREE.Euler(v*v*11*-s,(hs(i,o,999)-.5)*.8+v*v*5,v*v*-9*s));m.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)))}));
    this.marks.forEach((m,i)=>{const d=this.dice[0][i];m.position.set(d.position.x,q.mine&&q.stage==='mine'&&q.keep[i]?0:-50,d.position.z)})}
}
Knack3D.scenes={lock:LockScene,bars:BarsScene,keys:KeysScene,trap:TrapScene,iron:IronScene,horse:HorseScene,arm:ArmScene,dice:DiceScene};
