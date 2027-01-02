'use strict';
/* ---------- the joust seen (ui/joust.js) ----------
   JoustRiders3D: the two riders on the map's own tilt yard, drawn as its figures are (gfx/beast3d.js, hero3d.js): lances lowered as they
   near, each struck back in his saddle as the other's lance breaks, in splinters, or thrown out of it while his horse runs on.
   JoustView3D: the small view down your lance over it, its own little scene (gfx/knack3d.js): your horse's ears, the lance in your
   hand, the tilt beside you and your rival coming on along it. ---------- */
const JOUST3D={bits:26,life:1.1,fall:170,
  // (the view: U its units to a px of the map, lat how far over he rides, eye yours, grip your hand's, long the lance, near how close he is drawn)
  view:{U:.98,lat:6,eye:[.6,12.1,2.4],grip:[1.9,8.6,-1.4],long:15.5,near:7,fov:42,aim:9.2,chips:16,
    night:{sun:'#7d90b8',up:'#4c5c84',low:'#2e2c34',sky:['#101830','#22305a','#465478'],cloud:'#38446a',gold:'#e8a468'}}};
Object.assign(KNACK3D.scenes,{joust:{at:[0,9,0],from:[0,0,1],view:[20,20],sun:[-50,40,'#ffe0b0',1.5,0],air:['#9db6d8','#5c5034',.2],fog:[70,.006,'#b4c8d4'],lamps:[],sky:['#5b90c8','#93bbe0','#d3e2e8'],cloud:['#f4f0e6',.5],
  sand:['#d8b680','#c9a670','#e0c290','#cfae78'],ground:['#86a24c','#78953f','#93ad58','#6f8c3c']}});

class JoustRiders3D extends PropInstances3D{
  static now=null;
  static of(V){return this.now?.V===V?this.now:this.now=new JoustRiders3D(V)}
  constructor(V){super(V);this.V=V;this.bits=[];this.turn=new THREE.Quaternion();this.spin=new THREE.Euler();this.pos=new THREE.Vector3()}
  // (a splinter of a painted lance: three-sided, torn to a point at each end)
  build(){
    const m=new StreetModel3D(),ring=(x,r,a=0)=>[0,1,2].map(i=>[x,r*Math.cos(a+i*2.094),r*Math.sin(a+i*2.094)]),A=ring(-1.1,.16),B=ring(.5,.2,.3);
    m.belt(A,B,[0xffffff,0xd8d0c0,0xb8ac98]);for(let i=0;i<3;i++){const j=(i+1)%3;m.face(0xe8dcc0,[B[i],B[j],[1.5,.05,.02]]);m.face(0xc8b890,[A[j],A[i],[-1.7,-.04,.03]])}
    return{geo:m.geometry(),mat:this.solid}
  }
  ents(ents,q){
    this.q=q;
    for(const r of[q.me,q.him]){const p=r.place();ents.push({x:p.x,y:p.y,own:r.own,foe:!r.own,f:()=>this.draw(r,p)});
      if(r.fell&&r.fell.x!=null)ents.push({x:r.fell.x,y:r.fell.y,own:r.own,foe:!r.own,f:()=>this.fallen(r)})}
  }
  // (what each holds: his lance whole, or nothing once it is broken)
  static held(r){const L=r.look;return r.bare||(r.bare={...L,weapon:null})}
  static foot(r){return r.foot||(r.foot={...r.look,weapon:null,mount:null,mountModel:null,barded:false})}
  draw(r,p){
    const n=World3D.now,T=ctx.__tape,M=T.units.beasts,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,L=r.broke?JoustRiders3D.held(r):r.look,x=n.footX,y=n.up,z=n.footZ,go=r.v>1;
    // (the looks he may come to this course made before they are needed)
    const S=T.units.store;if(!r.own){S.body(JoustRiders3D.held(r),0);S.body(JoustRiders3D.foot(r),0)}S.body(mountLook(r.look),0);
    const s=r.struck,hit=s?MountedCombat3D.recoil(s.t/RIDING3D.impact,s.m):0,still=reducedMotion(),clip=r.low>.02&&!(r.broke&&!s)?'saddle:tilt':'seat';
    if(r.fell){const H=mountLook(r.look),G=M.gait(r,BEASTS3D[mountKind(r.look)],x,z,k,go,p.dir);return M.put(H,x,y,z,k,p.dir,G.clip,G.t,hit*RIDING3D.horse)}
    const lean=.1*r.low-hit*RIDING3D.recoil;
    if(r.own){const P=T.hero.mounted(r,L,x,y,z,k,p.dir,go,null,0,0,0,null,false,hit);if(P)T.hero.place(L,x,y,z,k,p.dir,{phase:0,attack:0,block:0,draw:0,hit:0,cut:0,clip,t:clip==='seat'?still?0:P.t:r.low,lean},false,P);return}
    const K=BEASTS3D[mountKind(L)],G=M.gait(r,K,x,z,k,go,p.dir);M.ride(L,0,x,y,z,k,p.dir,G.clip,G.t,M.tilt(r,x,z,k,p.dir)+hit*RIDING3D.horse,clip,clip==='seat'?still?0:G.t:r.low,lean,0,0,G.balance)
  }
  // thrown: back over his horse's tail and down, a while on his back, up again
  fallen(r){
    const n=World3D.now,T=ctx.__tape,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,f=r.fell,K=BEASTS3D[mountKind(r.look)],D=DISMOUNT,quiet=reducedMotion(),t=f.t,air=Math.min(1,t/D.fall),out=Motion3D.ease.out(air),
      up=Math.max(0,Math.min(1,(t-JOUST.down)/JOUST.rise)),seat=K.seat[1]*(1-out),back=(RIDING3D.slide+5)*out,c=Math.cos(f.dir),s=Math.sin(f.dir),
      p={clip:(up?'rise:':'unseat:')+'back',t:up||Math.min(1,t*RIDING3D.contact/D.fall),face:f.dir,lift:Beasts3D.lift(K.seat[0],air,quiet),dx:(seat-back)*c,dz:(seat-back)*s},L=JoustRiders3D.foot(r);
    if(!r.own)return T.units.beasts.dropped(L,p,n.footX,n.up,n.footZ,k);
    const lift=p.lift*k;T.hero.place(L,n.footX+p.dx*k,n.up+lift,n.footZ+p.dz*k,k,p.face,{phase:0,attack:0,block:0,draw:0,hit:0,cut:0,clip:p.clip,t:p.t,lean:0,air:lift})
  }
  // the lance that struck rider r breaks: splinters, in its colours, on along the way it went
  burst(r,m){
    if(!m.broke||reducedMotion())return;const p=r.place(),c=-Math.cos(p.dir),s=-Math.sin(p.dir),R=Math.random,h=(m.on==='helm'?11:8.5);
    for(let i=0;i<JOUST3D.bits;i++){const v=9+R()*26,a=(R()-.5)*1.5;this.bits.push({x:p.x-c*2,z:p.y-s*2,h:h+R()*2,vx:(c*Math.cos(a)-s*Math.sin(a))*v,vz:(s*Math.cos(a)+c*Math.sin(a))*v,vh:10+R()*26,t:0,r:[R()*6,R()*6,R()*6],w:(R()-.5)*26,k:.45+R()*.75,c:R()<.4?0:R()<.6?1:2})}
  }
  step(dt){
    this.begin();const I=[[.82,.2,.16],[.96,.93,.84],[.78,.58,.36]];
    this.bits=this.bits.filter(b=>{b.t+=dt;if(b.h>.15||b.vh>0){b.vh-=JOUST3D.fall*dt*.5;b.h=Math.max(.15,b.h+b.vh*dt);b.x+=b.vx*dt;b.z+=b.vz*dt;if(b.h>.15){b.r[0]+=b.w*dt;b.r[2]+=b.w*.7*dt}}return b.t<JOUST3D.life*6});
    for(const b of this.bits){const k=b.k*Math.min(1,(JOUST3D.life*6-b.t)*2);this.matrix.compose(this.pos.set(b.x,up3(b.x,b.z)+b.h,b.z),this.turn.setFromEuler(this.spin.set(...b.r)),this.scale.setScalar(k));this.put('bit',...I[b.c])}
    this.end()
  }
  clear(){this.bits.length=0;this.step(0)}
}

class JoustView3D extends Knack3D{
  build(q){
    const S=this.S,V=JOUST3D.view,T=THREE,y=q.yard,C=JoustRider.end(y)*V.U,len=y.half*V.U,hex=a=>a.map(c=>new T.Color(c).getHex()),sand=hex(S.sand),turf=hex(S.ground);
    PastScene.prototype.sky.call(this,this.scene);this.hour(darkness());this.cam.fov=V.fov;this.ground=new T.Group();this.scene.add(this.ground);
    this.part(s=>{
      // (raked sand along the tilt, grass past it: small pieces, each its own shade and grain)
      for(let i=0;i<42;i++)for(let j=0;j<90;j++){const P=(a,b)=>[-64+a*3,0,95-b*2.1],x=-62.5+i*3,m=x+V.lat/2,lane=Math.abs(m)<10.5+1.5*hs(j>>1,1,981),n=hs(i,j,982),c=(lane?sand:turf)[Math.floor(n*4)],u=.25*Math.floor(hs(i,j,983)*3);s.face(c,[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],13,[[u,0],[u+.25,0],[u+.25,.25],[u,.25]])}
      for(let i=0;i<620;i++){const e=hs(i,1,964)*2-1,x=-V.lat/2+Math.sign(e)*(11+Math.abs(e)*26),z=90-hs(i,2,964)*178,k=.55+.6*hs(i,3,964);for(let j=0;j<3;j++){const t=hs(i*3+j,1,965)*6.3;s.face(turf[(i+j)%4],[[x-.12,0,z],[x+.12,0,z],[x+.4*Math.cos(t)*k,1.2*k,z+.3*Math.sin(t)*k]])}}
      // (hoofprints down each lane)
      for(let i=0;i<150;i++){const l=i%2?1:-1,x=-V.lat/2+l*(V.lat/2+1.3*(hs(i,1,987)-.5)*2),z=84-i*1.15,c=sand[1];s.face(new T.Color(c).multiplyScalar(.62).getHex(),Array.from({length:6},(_,j)=>[x+.34*Math.cos(j*1.05),.03,z+.44*Math.sin(j*1.05)]))}
      // (the barrier: boards between posts, a rail on top, cloth hung along it in two colours)
      const n=Math.round(2*len/5),x=-V.lat/2,c=this.cloth(q);
      for(let i=0;i<=n;i++){const z=-len+2*len*i/n;s.stone(x,0,z,.5,5.5,.5,0,15,0x7a5230);if(i<n){const m=z+len/n;for(let j=0;j<3;j++)s.stone(x,.5+j*1.55,m,.24,1.5,2*len/n-.3,0,15,[0x9a6840,0x85532f,0xa87448][(i+j)%3]);s.stone(x+.2,2.3,m,.14,2.5,2*len/n-.5,0,15,c[i%2]);s.stone(x-.2,2.3,m,.14,2.5,2*len/n-.5,0,15,c[i%2])}}
      s.stone(x,5.3,0,.66,.5,2*len+.6,0,15,0xa06c40)
    },[0,0,0],this.ground);
    // the stand, its people in rows, and across from it the rail, more of them and the pavilions
    const folk=(s,x,y,z,i)=>{const C=[0x9a4438,0x3f6a8c,0x7d8a44,0xb98a3c,0x7a5a86,0xc8bca0,0x5c4a3c],F=[0xe0b08a,0xc98f68,0xf0c8a4,0xa87450],H=[0x3a2a20,0x6a4428,0xb08a4a,0x8a8a90,0x94382c],c=C[Math.floor(hs(i,1,984)*7)];
      const d=s.tint.setHex(c).multiplyScalar(.72).getHex(),w=hs(i,4,984)<.3?2.2:0;
      s.lathe(x,y,z,[[0,.62],[.9,.7],[1.9,.98],[2.35,.82],[2.55,.4]],[c,c,d],8);for(const a of[-1,1])s.rod([x,y+2.1,z+a*.95],[x+.35,y+(w?3.6:.9),z+a*(w?1.35:1.1)],.28,.22,[d,c,d]);s.lathe(x,y+2.5,z,[[0,.4],[.4,.62],[.85,.6],[1.2,.25]],[F[Math.floor(hs(i,2,984)*4)]],8);s.lathe(x-.06,y+3.1,z,[[0,.68],[.35,.62],[.62,.22]],[H[Math.floor(hs(i,3,984)*5)]],8)};
    this.stand=this.part(s=>{for(let k=0;k<4;k++){s.stone(-k*3.4,0,0,3.3,4.6+k*3,2*C-8,0,15,[0x8a5a36,0x7c4f2e][k%2]);for(let i=0;i<Math.floor((2*C-10)/2.9);i++)if(hs(i,k,985)<.84)folk(s,-k*3.4,4.6+k*3,-C+6+i*2.9+(k%2)*1.2,i*5+k)}
      const c=this.cloth(q);for(let i=0;i<Math.floor((2*C-8)/5);i++)s.stone(1.75,.6,-C+6.5+i*5,.16,3.4,4.5,0,15,c[i%2]);
      for(let i=0;i<5;i++){const z=-C+5+i*(2*C-10)/4;s.rod([-13,4,z],[-13,25,z],.32,.28,[0x7a5230,0x5c3a20,0x8a6038]);s.stone(-12.9,18.5,z+2.2,.16,5.6,4,0,15,c[i%2])}});
    this.rail=this.part(s=>{s.fence(0,-C-4,0,C+4,4,4.6);for(let i=0;i<Math.floor((2*C-16)/3.3);i++)if(hs(i,9,985)<.7)folk(s,-2.6-hs(i,8,985)*1.6,1.6,-C+10+i*3.3,i*7+3);
      const c=this.cloth(q);for(const z of[-C+1,C-1]){const col=c[z<0?0:1];s.lathe(-15,0,z,[[0,7.4],[7.5,6.9],[7.7,7.6],[14.5,1],[15.4,.3]],[col,0xf0e6d0,col,0xe2d6bc],16);s.rod([-15,15,z],[-15,18.5,z],.2,.16,[0xb08a3a])}});
    for(const m of[this.stand,this.rail])this.ground.add(m);
    // (a wood along the sky's edge, and the bushes before it)
    this.edge=new T.Group();this.scene.add(this.edge);const leaf=this.stuff(this.tex(TreeArt3D.sheet())),B=STILL_BAKE.trees;
    for(let i=0;i<15;i++){const sp=hs(i,1,988)<.3?'poplar':'oak',geo=Stills.wood({sp,v:i%4,snow:false}),b=geo.boundingBox||(geo.computeBoundingBox(),geo.boundingBox),h=13+8*hs(i,2,988),H=h/b.max.y,W=H*(B.slim[sp]||B.wide),m=new T.Mesh(geo,leaf);m.frustumCulled=false;m.scale.set(W,H,W);m.rotation.y=i*1.7;m.position.set(-77+i*11+4*hs(i,3,988),0,-88-16*hs(i,4,988));this.edge.add(m)}
    // (your horse under you, him on his)
    const man=this.man.bind(this),me=q.me.look,him=q.him.look;this.mine=man(mountLook(me));this.his=man(mountLook(him));this.foe=new KnackMan(this,him);this.scene.add(this.foe.mesh);this.bare=new KnackMan(this,JoustRiders3D.held(q.him));this.scene.add(this.bare.mesh);this.bare.mesh.visible=false;
    // (your lance: down its length from the hand, a painted stripe wound round it, its guard, its blunt crown)
    const c=this.cloth(q),L=V.long;this.lance=this.part(s=>{s.rod([0,0,3.4],[0,0,.6],.4,.36,[0xa06c40,0x7a5230,0x8a6038],9);s.drum(0,0,[[1.2,.4],[.3,1.5],[.1,1.56],[.2,1.2]],KNACK_STEEL,12,null,false);
      const N=22;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,r=.36-.16*a,R=.36-.16*b,z=-a*L,Z=-b*L,n=8,ring=(h,k)=>Array.from({length:n},(_,j)=>{const t=Math.PI*2*j/n;return[k*Math.cos(t),k*Math.sin(t),h]}),A=ring(z,r),B=ring(Z,R);for(let j=0;j<n;j++){const u=(j+1)%n;s.face((j+i)%n<n/2?c[0]:0xf2ead6,[A[j],A[u],B[u],B[j]])}}
      for(let i=0;i<3;i++){const t=i*2.094+.5;s.rod([0,0,-L+.1],[.34*Math.cos(t),.34*Math.sin(t),-L-.8],.15,.1,KNACK_STEEL)}});
    this.stump=this.part(s=>{s.rod([0,0,3.4],[0,0,-3.6],.4,.3,[0xa06c40,c[0],0xf2ead6,c[0]],9);s.drum(0,0,[[1.2,.4],[.3,1.5],[.1,1.56],[.2,1.2]],KNACK_STEEL,12,null,false);for(let i=0;i<5;i++){const t=i*1.257;s.rod([.18*Math.cos(t),.18*Math.sin(t),-3.4],[.3*Math.cos(t+.3),.3*Math.sin(t+.3),-4.6-hs(i,1,986)*1.8],.12,.02,[0xe8d4a8,0xc8a874])}});this.stump.visible=false;
    // (splinters as a lance breaks, and where a point is worth something: the two gold rings of its box, .kn-lance i)
    const chip=this.part(s=>{s.rod([-.7,0,0],[.7,.06,.03],.13,.02,[0xffffff,0xe0d0b0,0xc8b48c],4)});chip.visible=false;this.chips=Array.from({length:V.chips},(_,i)=>{const m=new T.Mesh(chip.geometry,chip.material);m.visible=false;m.frustumCulled=false;this.scene.add(m);return m});
    this.a=new T.Vector3();this.b=new T.Vector3();this.g=new T.Vector3();this.seen=new T.Vector3();this.z=new T.Vector3(0,0,-1);this.rows=new T.Quaternion()
  }
  // (the light it is ridden in: k how dark, 0 to 1, as the map's own; gold between)
  hour(k){
    if(!k)return;const N=JOUST3D.view.night,C=new THREE.Color(),u=this.u,s=this.behind.material.uniforms,to=(c,v,a)=>c.lerp(C.set(v),a),gold=Math.sin(Math.PI*k);
    to(u.sunC.value,N.sun,k);to(u.up.value,N.up,k);to(u.low.value,N.low,k);to(u.fogC.value,N.sky[2],k);u.fill.value*=1-.5*k;
    ['top','mid','low'].forEach((n,i)=>to(s[n].value,N.sky[i],k));to(s.cloud.value,N.cloud,k);for(const c of[s.low.value,u.fogC.value])to(c,N.gold,gold*.45);s.stars.value=k>.7?1:0
  }
  // (the yard's two colours: the holding's and white)
  cloth(q){return this.dye||(this.dye=[new THREE.Color(FACS[q.yard.holding.owner]?.col||'#a8402e').getHex(),0xf0e6d0])}
  fit(){}
  // a rider put at (x, z) facing along yaw: his mount, he in its saddle
  sit(h,m,x,z,yaw,clip,t,low,lean){
    h.pose(clip,t);h.mesh.position.set(x,0,z);h.mesh.rotation.set(0,yaw,0);h.mesh.updateMatrixWorld(true);if(!m)return;
    m.pose(low>.02?'saddle:tilt':'seat',low>.02?low:t,R=>R.straddle());m.mesh.rotation.set(0,yaw,0);m.mesh.position.set(0,0,0);m.mesh.updateMatrixWorld(true);
    const s=h.joint(h.r.seat),p=m.joint(m.r.hip);m.mesh.position.copy(s).sub(p);m.mesh.rotation.x=lean;m.mesh.updateMatrixWorld(true)
  }
  sync(q,dt){
    if(!this.lance)return;const V=JOUST3D.view,A=q.me,F=q.him,go=V.U*(A.p-A.far/2),gap=Math.max(-30,(A.far-2*A.p)*V.U),passed=q.stage==='pass',side=A.s,stride=A.p*V.U/22%1,still=this.still;
    this.ground.position.z=go;this.stand.position.x=side>0?-27:21;this.stand.rotation.y=side>0?0:Math.PI;this.rail.position.x=side>0?17:-23;this.rail.rotation.y=side>0?Math.PI:0;
    const bob=still?0:.28*Math.sin(stride*6.283);this.sit(this.mine,null,0,0,Math.PI,'run',stride);this.mine.mesh.position.y=bob*.5;
    const s=F.struck,hit=s&&s.t<1?Math.sin(Math.min(1,s.t/RIDING3D.impact)*Math.PI)*s.m*.4:0,z=-gap,m=F.broke?this.bare:this.foe;this.foe.mesh.visible=!F.broke;this.bare.mesh.visible=F.broke;
    const fall=F.fell?Math.min(1,F.fell.t/.46):0;this.sit(this.his,m,-V.lat,z,0,'run',(stride+.5)%1,F.broke?0:F.low,-hit-fall*1.2);if(fall){m.mesh.position.z-=fall*7;m.mesh.position.y+=Math.sin(fall*2.4)*2-fall*6}
    // (the marks on him: his shield's middle, his helm)
    const R=m.r;if(R.hold)this.a.copy(m.joint(R.hold));else this.a.copy(m.joint(R.hip)).y+=3;if(!passed)this.seen.copy(this.a);const P=JOUST.point,K=KNACK3D.man,tip=passed?q.hit||q.tip:q.tip;
    // the eye: over your horse's neck, turned after him as he comes up
    const C=this.cam;C.position.set(V.eye[0],V.eye[1]+bob*.5,V.eye[2]);this.b.set(-V.lat*.72,V.aim,-Math.max(gap,13));if(!passed)this.look0=this.b.clone();C.lookAt(this.look0||this.b);C.updateMatrixWorld(true);this.u.eye.value.copy(C.position);this.behind.material.uniforms.inv.value.multiplyMatrices(C.matrixWorld,C.projectionMatrixInverse);
    // the lance: from your hand to where its point lies over him, never through him
    this.g.set(...V.grip);this.g.y+=bob*.5;this.b.set(this.seen.x+tip.x*K,this.seen.y+tip.y*K,Math.min(this.seen.z,-V.near)).sub(C.position);const d=Math.min(this.b.length(),V.long+1);this.b.normalize().multiplyScalar(d).add(C.position).sub(this.g);
    const L=A.broke?this.stump:this.lance;this.lance.visible=!A.broke;this.stump.visible=A.broke;L.position.copy(this.g);L.scale.set(1,1,A.broke?1:this.b.length()/(V.long+.8));L.quaternion.setFromUnitVectors(this.z,this.b.normalize());
    const on=q.stage==='aim'?q.mark(q.tip).on:null;this.rings?.forEach((e,i)=>{const k=i?'helm':'shield';e.classList.toggle('on',on===k);if(passed){e.hidden=true;return}this.b.copy(this.seen);if(i){this.b.x+=P.head[0]*K;this.b.y+=P.head[1]*K}const d=this.b.distanceTo(C.position);this.b.project(C);e.hidden=false;e.style.left=50+50*this.b.x+'%';e.style.top=50-50*this.b.y+'%';e.style.width=100*q.by(P[k])*K*2/(2*d*Math.tan(V.fov*Math.PI/360)*C.aspect)+'%'});
    this.splinter(q,passed,dt)
  }
  // (the chips of both lances: out from where they broke, and down)
  splinter(q,passed,dt){
    if(!passed){this.flown=null;for(const c of this.chips)c.visible=false;return}
    if(!this.flown){this.flown=[];if(!this.still&&(q.me.broke||q.him.broke))this.chips.forEach((c,i)=>{const mine=i%2?q.me.broke:!q.him.broke;c.position.set(...(mine?[this.seen.x,this.seen.y,this.seen.z+2]:[-1.2,9.5,-3.5]));this.flown.push({v:[(hs(i,1,989)-.5)*26,6+hs(i,2,989)*16,-6-hs(i,3,989)*26],w:[hs(i,4,989)*14,hs(i,5,989)*14]});c.visible=true})}
    const d=q.past<JOUST.hold.s?dt*JOUST.hold.k:dt;this.flown.forEach((f,i)=>{const c=this.chips[i];f.v[1]-=46*d;c.position.x+=f.v[0]*d;c.position.y+=f.v[1]*d;c.position.z+=f.v[2]*d;c.rotation.x+=f.w[0]*d;c.rotation.z+=f.w[1]*d})
  }
  // (drawn over the map's own frame, in the box its panel keeps for it)
  draw(){}
  inset(dt,show){
    const box=this.q.el?.querySelector('.kn-lance');if(!box)return;this.rings||(this.rings=[...box.querySelectorAll('i')]);box.style.opacity=show;if(show<=.02)return;this.t+=dt;this.sync(this.q,dt);
    const V=World3D.V,r=V.r,c=V.cv.getBoundingClientRect(),b=box.getBoundingClientRect(),S=this.size||(this.size=new THREE.Vector2());r.getSize(S);const k=S.x/c.width,m=3,x=(b.left-c.left+m)*k,h=(b.height-2*m)*k,w=(b.width-2*m)*k,y=S.y-(b.top-c.top+m)*(S.y/c.height)-h;if(w<8||h<8)return;
    if(this.cam.aspect!==w/h){this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
    const auto=r.autoClear;r.setRenderTarget(null);r.setViewport(x,y,w,h);r.setScissor(x,y,w,h);r.setScissorTest(true);r.autoClear=true;try{r.render(this.scene,this.cam)}finally{r.setScissorTest(false);r.setViewport(0,0,S.x,S.y);r.setScissor(0,0,S.x,S.y);r.autoClear=auto}
  }
}
Knack3D.scenes.joust=JoustView3D;
