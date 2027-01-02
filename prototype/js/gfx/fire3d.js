'use strict';

// Local +Y is up. A wall bracket points out along +Z. The glass is centred on the origin.
class Fixture3D extends PropBatch3D{
  static iron=[0x393039,0x554445,0x27242b,0x735641];
  static oak=[0x75452a,0x915d36,0x56341f,0x60361f];
  static brass=[0xb67a36,0xd59a47,0x945326];
  drum(x,y,z,r,h,top,colors,n=4,depth=1){
    const ring=(w,v)=>Array.from({length:n},(_,i)=>{
      const a=(i+.5)*2*Math.PI/n;
      return [x+Math.cos(a)*w,v,z+Math.sin(a)*w*depth]
    });
    const A=ring(r,y),B=ring(top,y+h);
    this.belt(A,B,colors);this.face(colors[0],B);this.face(colors[0],A.reverse())
  }
  lantern(){
    const {iron,brass}=Fixture3D;
    this.drum(0,-1.37,0,1.14,.34,1.49,iron);
    this.drum(0,-1.03,0,1.39,.16,1.39,brass);
    for(const i of [-1,1])for(const j of [-1,1])this.drum(i*.83,-.87,j*.83,.16,1.86,.16,iron);
    this.drum(0,.94,0,1.55,.2,1.55,brass);
    this.drum(0,1.14,0,1.75,.86,.43,iron);
    this.drum(0,2,0,.36,.46,.36,brass)
  }
  post(){
    const {iron,oak}=Fixture3D;
    this.drum(0,0,0,1.36,1.7,1.12,[0x726965,0x958780,0x5b5557]);
    this.drum(0,1.7,0,.84,10,.61,oak);
    for(const y of [1.75,2.6,10.65,11.35])this.drum(0,y,0,.99,.35,.99,iron)
  }
  bracket(){
    this.drum(0,.6,-1.92,.38,2.54,.38,Fixture3D.iron);
    this.drum(0,2.42,-.85,.35,.48,.35,Fixture3D.iron,4,5.6)
  }
  // A wall torch leans out from its plate. Its head is at the origin.
  torch(){
    const {iron,oak}=Fixture3D;
    const ring=(r,y,z)=>Array.from({length:4},(_,i)=>{
      const a=(i+.5)*Math.PI/2;
      return [Math.cos(a)*r,y,z+Math.sin(a)*r]
    });
    this.drum(0,-3,-1.5,.62,1.3,.62,iron,4,.35);
    this.belt(ring(.3,-2.5,-1.3),ring(.34,-.5,0),oak);
    const cup=ring(.56,.1,0);
    this.belt(ring(.46,-.55,0),cup,iron);this.face(iron[2],cup)
  }
  brazier(){
    const {iron,brass}=Fixture3D;
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3,x=1.26*Math.cos(a),z=1.26*Math.sin(a);
      this.drum(x,0,z,.36,3.8,.23,iron);this.drum(x,.2,z,.39,.34,.39,brass)
    }
    this.drum(0,1.5,0,1.38,.28,1.38,iron,8);
    this.drum(0,3,0,1.25,1.45,2.51,iron,8);
    this.drum(0,4.45,0,2.56,.3,2.56,brass,8);
    this.drum(0,4.75,0,2.35,.16,2.35,[0x392328],8)
  }
  pit(){
    this.drum(0,.02,0,4.55,.25,4.43,[0x392e2a],10);
    for(let i=0;i<11;i++){
      const a=i*Math.PI*2/11,h=.91+.6*hs(i,1,25);
      this.drum(4.38*Math.cos(a),-.17,4.38*Math.sin(a),1.37,h,.91,[0x8c8073,0x776b62,0xa49881],5)
    }
  }
  logs(){
    for(const s of [-1,1]){
      const end=d=>Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3;
        return [d*3.45,.94+s*.31+.68*Math.cos(a),s*d*1.8+.76*Math.sin(a)]
      });
      const A=end(-1),B=end(1);
      this.belt(A,B,[0x4d2b1d,0x2b2020,0x7f4527]);this.face(0xa56839,A);this.face(0x90572f,B)
    }
  }
  spit(){
    for(const z of [-4.9,4.9])this.drum(0,0,z,.32,7.6,.23,Fixture3D.oak);
    this.drum(0,7.1,0,.31,.38,.31,Fixture3D.iron,4,26)
  }
  roast(){this.drum(0,6.32,0,1.35,1.65,1.13,[0xb35329,0x84301f,0xcf753d],7,.78)}
  glass(){this.drum(0,-.87,0,1.12,1.81,1.12,[0xffdf88,0xfff7c4,0xffc14e])}
  flame(){
    const ring=(r,h,x)=>Array.from({length:5},(_,i)=>[x+r*Math.cos(i*1.257),h,r*Math.sin(i*1.257)]);
    const a=ring(.62,0,0),b=ring(1,.24,0),c=ring(.46,.62,.17);
    this.belt(a,b,[0xff8524,0xffbc31]);this.belt(b,c,[0xffd542,0xffed86,0xffa42c]);
    for(let i=0;i<5;i++)this.face(i%2?0xff7c22:0xffa321,[c[i],c[(i+1)%5],[-.25,1,0]])
  }
  chip(){this.drum(0,0,0,.74,1,.45,[0xffffff,0xd7d7d7,0xbcbcbc],5)}
  // A wall coming down: a block with its corners knocked off, a length of log (each lying at a tilt), a ball of dust.
  block(){
    const P=[[-1,-1,-.8],[.9,-1,-1],[1,-.9,.8],[-.9,-1,1],[-.8,.9,-1],[1,1,-.7],[.8,.8,1],[-1,1,.8]].map(([x,y,z])=>[.5*x-.2*y,.46*y+.22*x+.12*z,.4*z-.08*y]);
    for(const [c,q] of [[0xffffff,[4,7,6,5]],[0xb4b4b4,[0,1,2,3]],[0xdedede,[3,2,6,7]],[0xc6c6c6,[1,0,4,5]],[0xd2d2d2,[2,1,5,6]],[0xbebebe,[0,3,7,4]]])this.face(c,q.map(i=>P[i]))
  }
  log(){
    const ring=(x,y,r)=>Array.from({length:6},(_,i)=>[x+Math.sin(i*1.047)*r*.3,y+Math.sin(i*1.047)*r,Math.cos(i*1.047)*r]),A=ring(-.5,-.16,.13),B=ring(.5,.16,.12);
    this.belt(A,B,[0xffffff,0xcfcfcf,0xb4b4b4]);this.face(0xffffff,B);this.face(0xffffff,A.reverse())
  }
  dust(){
    const ring=(y,r)=>Array.from({length:8},(_,i)=>[Math.cos(i*.785)*r,y,Math.sin(i*.785)*r]),R=[[-.46,.2],[-.2,.44],[.16,.46],[.44,.22]].map(([y,r])=>ring(y,r));
    for(let i=0;i<3;i++)this.belt(R[i],R[i+1],[0xffffff]);
    this.face(0xffffff,R[3]);this.face(0xffffff,R[0].reverse())
  }
  // (round: a bead of fire, a ball of smoke; it was four-sided)
  spark(){this.drum(0,0,0,.38,.5,.64,[0xffffff],7);this.drum(0,.5,0,.64,.5,.3,[0xffffff],7)}
  // A mound of coals a unit across: lumps, dark to white hot at its heart (lit by itself; its instance's colour breathes).
  coals(){
    const hot=[0xffd873,0xff9a2e,0xe8561c,0xa9321a,0x4a1d18,0x2c1a1c];
    for(let i=0;i<13;i++){
      const a=i*2.4,q=Math.sqrt(i/13),r=.2+.1*hs(i,3,25),k=Math.min(5,Math.floor(q*4.2+hs(i,5,25)*1.7)),y=.3*(1-q*q);
      this.drum(Math.cos(a)*q*.86,y-.22,Math.sin(a)*q*.86,r,.34+.1*hs(i,7,25),r*.55,[hot[k],hot[Math.min(5,k+1)],hot[k]],5)
    }
  }
}

/* A fire's flame in the 3D view (the owner, 2026-12-20: "redesign the fire effect to be more realistic"): the 2D view's own flame
   (fire.js fireFlame, pieces.js PX.fireFlame) on a card that stands at its foot and turns to face you, as the figures' cards do
   (view3d.js standMat: tall keeps its px at any tilt). Its pictures one sheet: a column a frame, a row a lean (the wind's, -2..2),
   each at WORLD3D.fine px a game px, its foot at the middle of its cell's foot. An instance's colour picks its cell (r: frame, g:
   row) and its strength (b). Unlit, see-through at its coolest tips, in the veil as the rest */
class FlameCards3D{
  static sheet(){
    if(this.pics)return this.pics;
    const r=WORLD3D.fine,[w,h]=FLAMES.size.camp,L=FLAMES.wind.lean,cw=(w+2*L)*r,ch=(h+2)*r,n=FLAMES.frames,c=document.createElement('canvas');
    c.width=cw*n;c.height=ch*(2*L+1);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    for(let l=-L;l<=L;l++)for(let f=0;f<n;f++){const s=fireFlame('camp',f,l,r);g.drawImage(s.img,f*cw+(cw>>1)-s.ax,(l+L)*ch+ch-s.img.height)}
    return this.pics={c,cols:n,rows:2*L+1,w:cw/r,h:ch/r}
  }
  static mat(V,U){
    const S=this.sheet();
    return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
      uniforms:{map:{value:V.tex(S.c)},cell:{value:new THREE.Vector2(1/S.cols,1/S.rows)},tall:V.tall,veilUp:VEIL_UP,veilR:U.veilR,veilA:U.veilA,veilG:U.veilG},
      vertexShader:`uniform vec4 veilR; uniform vec2 cell; uniform float veilUp,tall; varying vec2 vVeil,st; varying float vA;
        void main(){
          vec3 a=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
          vec4 p=modelViewMatrix*vec4(a.x,a.y+position.y*length(instanceMatrix[1].xyz)*tall,a.z,1.);
          p.x+=position.x*length(instanceMatrix[0].xyz);
          st=vec2((instanceColor.r+position.x+.5)*cell.x,1.-(instanceColor.g+1.-position.y)*cell.y);vA=instanceColor.b;
          vVeil=(vec2(a.x,a.z-veilUp*a.y)-veilR.xy)/veilR.zw;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`uniform sampler2D map,veilA,veilG; varying vec2 vVeil,st; varying float vA;
        void main(){
          vec4 c=texture2D(map,st);if(c.a<.05)discard;
          gl_FragColor=vec4(c.rgb,c.a*vA);
          #include <colorspace_fragment>
          ${VEIL_GLSL}
        }`})
  }
  // (its card: a quad a unit wide and tall, its foot's middle at the origin)
  static geo(){return new THREE.PlaneGeometry(1,1).translate(0,.5,0)}
}

// Each kind shares its geometry and a growable instance buffer. Only solid fittings cast shadows.
class Fire3D extends PropInstances3D{
  constructor(V,scene,U=V.veilU){
    super(V,scene,U);
    this.V=V;this.U=U;this.glow=Fire3D.emissive(U,1);this.smoke=Fire3D.emissive(U,.24)
  }
  static emissive(U,alpha){
    return new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:alpha<1,depthWrite:alpha===1,
      uniforms:{veilUp:VEIL_UP,veilR:U.veilR,veilA:U.veilA,veilG:U.veilG,alpha:{value:alpha}},
      vertexShader:`uniform vec4 veilR; uniform float veilUp; varying vec2 vVeil; varying vec3 tint;
        void main(){
          vec4 p=instanceMatrix*vec4(position,1.);
          vVeil=(vec2(p.x,p.z-veilUp*p.y)-veilR.xy)/veilR.zw;
          tint=color*instanceColor;
          gl_Position=projectionMatrix*modelViewMatrix*p;
        }`,
      fragmentShader:`uniform sampler2D veilA,veilG; uniform float alpha; varying vec2 vVeil; varying vec3 tint;
        void main(){
          gl_FragColor=vec4(tint,alpha);
          #include <colorspace_fragment>
          ${VEIL_GLSL}
        }`})
  }
  begin(t=fireTime(),cam=null){
    this.cam=cam;
    this.t=t;
    super.begin()
  }
  build(kind){
    if(kind==='flame')return {geo:FlameCards3D.geo(),mat:FlameCards3D.mat(this.V,this.U)};
    const model=new Fixture3D(),fx=kind==='smoke'||kind==='spark';
    if(fx)model.spark();else model[kind]();
    const mat=kind==='smoke'||kind==='dust'?this.smoke:fx||kind==='glass'||kind==='coals'?this.glow:this.solid;
    return {geo:model.geometry(),mat}
  }
  lamp(x,y,z,k,angle,lit,street=false){
    if(street)this.add('post',x,y-13*k,z,k);
    else this.add('bracket',x,y,z,k,angle);
    this.add('lantern',x,y,z,k,angle);
    this.add('glass',x,y,z,k,angle,k,.19+lit,.25+lit*.78,.33+lit*.49)
  }
  static mount(m,n,id){
    const q=n/m.cell,D=PX.MODEL_CAMERA.depth,k=clamp(q*2,.55,1.7);
    for(const f of m.px.F){
      if(f.ghost||f.gable||f.cls!=='wall'||!f.eu||!f.O)continue;
      for(const d of f.dec||[]){
        if(!/^(door|arch|gate|hatch|barn|flap)/i.test(d.kind))continue;
        const side=PX.hash(id,4,91)<.5?-1:1,edge=2.8*k/q;
        const left=d.u0-edge,right=d.u0+d.w+edge;
        const u=left<edge?right:right>f.fw-edge?left:side<0?left:right;
        if(u<0||u>f.fw)continue;
        const a=(u-(f.uo||0))/f.su,angle=Math.atan2(f.n[0],f.n[1]*D);
        return {x:(f.O[0]+a*f.eu[0])*q+Math.sin(angle)*1.92*k,
          y:(f.O[2]+d.h*.73)*q,z:(f.O[1]+a*f.eu[1])*q/D+Math.cos(angle)*1.92*k,k,angle}
      }
    }
    return false
  }
  light(x,y,z,id,r,s,building=false){
    if(!this.cam||!s||LIGHTQ.length>=FLAMES.lights)return;
    const q={x:x-this.cam.x,y:z-y-this.cam.y+World3D.now.L,point:{x,y,z},id,r,s};
    if(building)nlPush(q);else LIGHTQ.push(q)
  }
  lot(t,l,o,dark){
    const tier=LOT_TIER[t.kind],{lantern:L,brazier:R}=NIGHT_LIGHTS,P=o.mesh.position;
    if(TILT_YARD.types.includes(l.type))return this.yard(l,dark);
    if(l.k!=='centre'){
      if(!L.tiers.includes(tier)||PX.hash(l.id,3,91)>=L.share)return;
      const p=o.mount??(o.mount=Fire3D.mount(o.m,o.bn,l.id));
      if(!p)return;
      const id=l.id*7+2,x=P.x+p.x,y=P.y+p.y,z=P.z+p.z,b=nlAt(dark,id,...L.dusk);
      this.lamp(x,y,z,p.k,p.angle,b);
      this.light(x,y,z,id,L.r,b,true)
    }else if(R.tiers.includes(tier)){
      const id=l.id*7+3,b=nlAt(dark,id,...R.dusk),geo=o.mesh.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      const z=P.z+(o.mesh.userData.court||geo.boundingBox).max.z+R.down;
      for(let i=0;i<2;i++){
        const x=o.bx+o.bn/2+(i?R.apart:-R.apart),y=up3(x,z);
        this.add('brazier',x,y,z);
        if(b>0){
          this.burn(x,y+4.92,z,id+i,b,.68);
          this.light(x,y+7,z,id+i,R.r,b,true)
        }
      }
    }
  }
  // A tilt yard's braziers, by both lanes: lit at dusk, so it can be ridden at night too (tiltyard3d.js).
  yard(l,dark){
    const R=NIGHT_LIGHTS.brazier;
    TiltYard3D.braziers(l).forEach((p,i)=>{
      const id=l.id*7+i,b=nlAt(dark,id,...R.dusk),y=up3(p.x,p.y);
      this.add('brazier',p.x,y,p.y);
      if(b<=0)return;
      this.burn(p.x,y+4.92,p.y,id,b,.68);
      this.light(p.x,y+8,p.y,id,R.r*1.5,b)
    })
  }
  // A holding's wall torch (walltorches.js): its head at (x, y, z), turned the way its face looks.
  torch(x,y,z,angle,id,lit){
    const T=NIGHT_LIGHTS.torch;
    this.add('torch',x,y,z,1,angle);
    if(lit>0){
      this.burn(x,y+.1,z,id,lit,T.flame);
      this.light(x,y+1,z,id,T.r,lit*T.s,true)
    }
  }
  camp(x,y,z,seed,k=1){
    const lit=campFireLit(seed);
    this.burn(x,y,z,seed,lit?1:0,k);
    if(lit&&FLAMES.on)this.light(x,y+3*k,z,seed,FLAMES.light,1)
  }
  pit(x,y,z,seed){
    const v=seed&3;
    if(v!==3)this.add('pit',x,y,z);
    this.add('logs',x,y,z);
    if(v===1||v===2)this.add('spit',x,y,z,1,Math.PI/2);
    if(v===2)this.add('roast',x,y,z)
  }
  // A fire burnt down: its stones, a charred log or two, coals dying in the ash, a little smoke.
  ashes(x,y,z,seed){
    const glow=.3+.3*fireNoise(this.t*.5,seed);
    this.add('pit',x,y,z,.8);
    this.add('logs',x,y-.3,z,.62,seed%7,.62,.34);
    this.add('coals',x,y+.35,z,2,seed,1.3,glow,glow*.72,glow*.6)
  }
  // Smoke and nothing else.
  smoulder(x,y,z,id){this.fume(x,y,z,id,0,1)}
  // Dust kicked up round a scuffle: low, wide, the ground's colour.
  dust(x,y,z,id){
    const [r,g,b]=ENC_INK.dust,still=reducedMotion();
    for(let i=0;i<9;i++){
      const p=still?.5:(this.t*.7+hs(i,id,76))%1,a=i*2.4+id,q=5+4*hs(i,id,77)+3*p,c=(.75+.25*p)/255;
      this.add('smoke',x+Math.cos(a)*q,y+.6+p*5,z+Math.sin(a)*q*.8,.8+2.2*Math.sin(Math.PI*p),a,.5+1.5*Math.sin(Math.PI*p),r*c,g*c,b*c)
    }
  }
  burn(x,y,z,id,lit,k=1){
    const t=this.t;
    for(let i=0;i<3;i++){
      const a=i*2.1+id,f=fireNoise(t*1.4,id+i*31);
      this.add('spark',x+Math.cos(a)*1.18*k,y,z+Math.sin(a)*1.18*k,.69*k,a,.36*k,.52+f*.43,.035+f*.09,.009)
    }
    if(lit>0)this.flame(x,y,z,id,lit,k);
    this.fume(x,y,z,id,lit,k)
  }
  fume(x,y,z,id,lit,k){
    const t=this.t;
    for(let i=0;i<FLAMES.smoke;i++){
      // (dark as it leaves the flame, paler and wider as it climbs, the way the wind blows: fire.js fireSmoke)
      const p=(t/FLAMES.smokeLife+hs(i,id,74))%1,s=(.3+p*1.9)*k*(lit?1:FLAMES.camp.wisp),w=fireWind(),c=.14+.26*p;
      this.add('smoke',x+k*(Math.pow(p,1.3)*FLAMES.drift*(w||.3)+Math.sin(p*5+id)*p),y+((lit?4:1)+p*FLAMES.up*(1-.3*Math.abs(w)))*k,z+k*Math.sin(p*8+i)*p,s,p*5,s,c,c*.92,c*.88)
    }
  }
  // A flame at its foot, its embers rising over it.
  flame(x,y,z,id,lit,k){
    const t=this.t;
    // (its flame: the 2D view's on a card (FlameCards3D), leaned by the wind, the way the wind blows as you look)
    const S=FlameCards3D.sheet(),L=FLAMES.wind.lean,l=fireLean()*(this.V.flip.value<0?-1:1);
    this.add('flame',x,y-.3*k,z,S.w*k,0,S.h*k,fireFrameAt(t,id),l+L,Math.min(1,lit));
    for(let i=0;i<FLAMES.embers;i++){
      const p=(t/FLAMES.emberLife+hs(i,id,75))%1,a=p*6+i*2.4+id,w=fireWind();
      this.add('spark',x+k*(Math.cos(a)*p+(w||.3)*p*p*8),y+(2+(p*.55+p*p*.45)*FLAMES.rise)*k,z+k*Math.sin(a)*p,(.48-.35*p)*k,a,.6*k,lit,lit*(1-p)*.6,.03)
    }
  }
  /* A building's fire (h: its bed as Build3D.hearthsOf found it, at (x, y, z)): its coals along its bed, glowing brighter and duller, a
     flame at its middle and a smaller one either side, each in its own time; hot, 0-1: its bellows at work */
  hearth(x,y,z,h,id,hot=0){
    const K=HEARTHS.solid,t=this.t,r=Math.min(h.d,h.w),n=Math.max(1,Math.min(4,Math.round(h.w/r))),step=n>1?2*(h.w-r)/(n-1):0;
    for(let i=0;i<n;i++){
      const o=(i-(n-1)/2)*step,b=.78+.34*fireNoise(t*K.breathe,id+i*31)+hot*K.flare.glow;
      this.add('coals',x+h.ax*o,y,z+h.az*o,r*1.05,i*1.7+id,r*K.heap,b,b*(.88+.12*b),b)
    }
    const k=Math.min(K.flame.max,Math.max(K.flame.min,Math.min(h.w,h.d*2)*K.flame.k),h.room*K.flame.room/FLAMES.size.camp[1])*(1+hot*K.flare.k);
    this.flame(x,y+.3,z,id,1,k);
    if(n>1)for(const s of [-1,1])this.flame(x+h.ax*s*h.w*K.side.at,y+.2,z+h.az*s*h.w*K.side.at,id+s*53,1,k*K.side.k)
  }
}
