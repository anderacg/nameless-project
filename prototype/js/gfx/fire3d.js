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
  spark(){this.drum(0,0,0,.65,1,.49,[0xffffff])}
}

// Each kind shares its geometry and a growable instance buffer. Only solid fittings cast shadows.
class Fire3D{
  constructor(V,scene=V.scene,U=V.veilU){
    this.scene=scene;this.groups=new Map();this.matrix=new THREE.Matrix4();this.scale=new THREE.Vector3();
    this.solid=V.veiled(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),U,true,true);
    this.glow=Fire3D.emissive(U,1);this.smoke=Fire3D.emissive(U,.24)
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
    for(const g of this.groups.values())g.n=0
  }
  add(kind,x,y,z,size=1,angle=0,h=size,tint=1,green=tint,blue=tint){
    let g=this.groups.get(kind);
    if(!g){
      const model=new Fixture3D(),fx=kind==='smoke'||kind==='spark';
      if(fx)model.spark();else model[kind]();
      const mat=kind==='smoke'?this.smoke:fx||kind==='glass'||kind==='flame'?this.glow:this.solid;
      this.groups.set(kind,g={geo:model.geometry(),mat,n:0})
    }
    const i=g.n++;
    let m=g.mesh;
    if(!m||i===m.instanceMatrix.count){
      const cap=m?i*2:8,next=new THREE.InstancedMesh(g.geo,g.mat,cap);
      next.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*cap),3);
      if(m){
        next.instanceMatrix.array.set(m.instanceMatrix.array);next.instanceColor.array.set(m.instanceColor.array);
        this.scene.remove(m);m.dispose()
      }
      m=g.mesh=next;m.castShadow=m.receiveShadow=g.mat===this.solid;
      this.scene.add(m)
    }
    this.matrix.makeRotationY(angle).scale(this.scale.set(size,h,size)).setPosition(x,y,z);
    m.setMatrixAt(i,this.matrix);m.instanceColor.setXYZ(i,tint,green,blue)
  }
  end(){
    for(const {mesh:m,n} of this.groups.values()){
      m.count=n;m.visible=n>0;
      if(!n)continue;
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;cullBy(m)
    }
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
      const z=P.z+geo.boundingBox.max.z+R.down;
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
  burn(x,y,z,id,lit,k=1){
    const t=this.t;
    for(let i=0;i<3;i++){
      const a=i*2.1+id,f=fireNoise(t*1.4,id+i*31);
      this.add('spark',x+Math.cos(a)*1.18*k,y,z+Math.sin(a)*1.18*k,.69*k,a,.36*k,.52+f*.43,.035+f*.09,.009)
    }
    if(lit>0){
      for(let i=0;i<6;i++){
        const a=i*2.4+id+t*.42,d=i?1.42*k:0,f=fireNoise(t*1.7,id+i*37);
        this.add('flame',x+Math.cos(a)*d,y,z+Math.sin(a)*d,(i?1.04:1.62)*k,a,(i?2.1+4*f:4.6+3.8*f)*k,lit,lit,lit)
      }
      for(let i=0;i<FLAMES.embers;i++){
        const p=(t/FLAMES.emberLife+hs(i,id,75))%1,a=p*6+i*2.4+id;
        this.add('spark',x+k*(Math.cos(a)+p*FLAMES.drift*.6),y+(2+p*FLAMES.rise)*k,z+k*Math.sin(a),(.48-.35*p)*k,a,.6*k,lit,lit*(1-p)*.6,.03)
      }
    }
    for(let i=0;i<FLAMES.smoke;i++){
      const p=(t/FLAMES.smokeLife+hs(i,id,74))%1,s=(.3+Math.sin(p*Math.PI)*1.6)*k*(lit?1:FLAMES.camp.wisp);
      this.add('smoke',x+k*(p*FLAMES.drift+Math.sin(p*5+id)),y+((lit?4:1)+p*FLAMES.up)*k,z+k*Math.sin(p*8+i),s,p*5,s,.22,.19,.18)
    }
  }
}
