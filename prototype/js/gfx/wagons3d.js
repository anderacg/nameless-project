'use strict';

// Battle pixels, +X down the road. The axle is the origin of the cart and its load.
class WagonModel3D extends MarketModel3D{
  constructor(){super(1)}
  bed(burnt,alone){
    const [dark,oak,gold]=burnt?[0x281f22,0x463433,0x684538]:this.wood;
    this.box(0,4.85,0,1.3,1.3,15,dark);
    for(const s of [-1,1]){
      this.box(0,6.05,3.8*s,6,2.96,1.25,dark);
      this.beam([8,8.8,4*s],[alone?15:29,alone?.5:10.3,4*s],.94,oak);
      for(const y of [9.8,11.48])this.box(-.5,y,5.34*s,24,1.54,.78,y<10?oak:gold);
      for(const x of [-11,-3,4,10])this.box(x,9,5.83*s,.91,4.67,.48,dark)
    }
    this.box(-.5,8.83,0,24,1.35,11.3,oak);
    for(let i=-2;i<=2;i++)this.box(-.5,10.16,2*i,23,.18,1.92,i%2?gold:oak);
    for(const x of [-12.2,11.2])this.box(x,10,0,.65,1.65,10.4,gold)
  }
  static arch(x,r){
    return [[-1,0],[-1,5],[-.86,7.8],[-.5,9.9],[0,10.6],[.5,9.9],[.86,7.8],[1,5],[1,0]].map(([z,y])=>[x,13+y*r,z*6.18*r])
  }
  cover(){
    const sections=[[-8,1],[-4,.95],[0,1],[4,.95],[8,1],[11,.98]];
    let prev;
    for(const [x,r] of sections){
      const a=WagonModel3D.arch(x,r);
      if(prev)for(let j=0;j<8;j++)this.face(j===0||j===7?0xc6b9a7:0xfff9ec,[prev[j],prev[j+1],a[j+1],a[j]]);
      prev=a
    }
  }
  hoops(burnt){
    for(const x of [-8,0,8]){
      const a=WagonModel3D.arch(x,1.013);
      for(let i=0;i<8;i++){
        if(burnt&&x===0&&i>1&&i<7)continue;
        this.beam(a[i],a[i+1],.61,burnt?0x493732:0x623c2a)
      }
    }
  }
  cart(){this.bed(false,false);this.hoops(false)}
  abandoned(){this.bed(false,true);this.hoops(false)}
  wreck(){
    this.bed(true,true);this.hoops(true);
    for(let i=0;i<4;i++)this.beam([-10,10.7,i-4],[4-i,11.2,4-i],1.3,i%2?0x2c2222:0x5c4031);
    for(const x of [-6,1])this.box(x,11.2,-1,1.2,.54,.8,0xcb592b)
  }
  wheels(){
    const r=CARAVAN_ART.wheel[1],n=CARAVAN_ART.spokes;
    for(const s of [-1,1]){
      const z=s*6.97,ring=(radius,d)=>Array.from({length:n*2},(_,j)=>{
        const t=Math.PI*j/n;return [radius*Math.cos(t),radius*Math.sin(t),z+d]
      });
      const a=ring(r,-.55),b=ring(r,.55),c=ring(r-.97,.55),d=ring(r-.97,-.55);
      this.belt(a,b,[this.iron]);this.belt(b,c,[this.wood[1]]);this.belt(c,d,[this.wood[0]]);this.belt(d,a,[this.wood[1]]);
      const rim=ring(r-.78,0);
      for(let j=0;j<n;j+=2)this.beam(rim[j],rim[j+n],.57,this.wood[2]);
      this.box(0,-1.13,z,2.26,2.26,2.02,this.wood[0]);
      this.box(0,-.57,z+s*1.08,1.14,1.14,.31,this.iron)
    }
  }
  logs(){
    for(const [y,z] of [[1.18,-1.22],[1.18,1.22],[3.25,0]]){
      const end=x=>Array.from({length:7},(_,j)=>[x,y+Math.sin(j*.898)*1.26,z+Math.cos(j*.898)*1.26]);
      const a=end(-2.5),b=end(8);
      this.belt(a,b,this.wood.slice(0,2));this.face(this.wood[3],a);this.face(this.wood[2],b.reverse())
    }
  }
  team(){
    const hide=0xad8e66,pale=0xdac8a7,strap=0x563326;
    const ring=(x,y,w,h)=>Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4;return [x,y+h*Math.cos(a),w*Math.sin(a)]
    });
    const body=[ring(-5,9,2.68,3.18),ring(-2,9,4.45,5),ring(6,9,4,4.44),ring(9,9.5,4.56,5.7),ring(13,8.7,3.19,3.6)];
    this.face(hide,body[0]);this.face(hide,body.at(-1).slice().reverse());
    for(let i=1;i<body.length;i++)this.belt(body[i-1],body[i],[hide,hide,hide,pale,pale,hide,hide,hide]);
    this.box(14,5.2,0,5.8,5.6,5.45,hide);
    this.box(16.7,4.2,0,3.88,3.2,5.29,0xd4b294);
    this.box(16.7,6.74,0,1,.79,5.45,strap);
    this.box(10,13,0,1.67,1.26,11.3,this.wood[1]);
    this.box(10,11.7,0,1.04,1.3,10.63,this.wood[0]);
    for(const s of [-1,1]){
      this.box(15.4,8.45,2.75*s,.83,.86,.27,0x221b18);
      this.box(18.6,5.94,1.35*s,.34,.61,.9,strap);
      this.beam([13,9.8,1.4*s],[12,11.6,4.3*s],1.12,0xeee0be);
      this.beam([12,11.6,4.3*s],[13.4,13.28,4.46*s],.73,0xfff0cd);
      this.beam([10,9,4.2*s],[10,13.86,4.2*s],.82,strap)
    }
    this.beam([-4,10,0],[-6,3.5,0],.63,hide);
    this.box(-6,2,0,1.11,2,1.07,0x47312a);
    const hood=0x86613d,skin=0xd19a68;
    this.box(24,5,2,4,6,4.8,0x71482f);
    this.box(24,7,2,4.2,1,5,strap);
    this.box(24,10.5,2,4.8,4.17,5.35,hood);
    this.box(24,14.6,2,3.92,1.18,4.32,hood);
    this.box(24.7,14.04,2,4.9,.86,5.21,0x62412f);
    this.box(23.6,10,2,4.18,1.44,5.16,0xb7905f);
    this.box(26,11,2,1.33,3,3.77,skin);
    for(const s of [-1,1]){
      this.box(26.66,12.41,2+s,.25,.6,.55,0x302219);
      this.beam([24,9.8,2+2.6*s],[25.7,7,2+3*s],1.44,hood);
      this.box(25.8,6.5,2+s*3,1.44,1.44,1.44,skin)
    }
    this.beam([22,15,5],[28,1,5],.64,this.wood[0]);
    this.beam([17,6.8,-2.6],[25.7,7,-1],.32,strap)
  }
  // (what is left of that when the ox and its drover are models of their own: the yoke on its neck, its bows, the lead to his hand)
  yoke(){
    this.box(11.4,14.3,0,1.67,1.26,9.4,this.wood[1]);
    for(const s of [-1,1]){
      this.beam([10.4,10.3,4*s],[11.4,14.1,4*s],.9,this.wood[0]);
      this.beam([11.4,14,2.9*s],[12.6,7.6,2.7*s],.62,this.wood[0])
    }
    this.beam([12.6,7.6,-2.7],[12.6,7.6,2.7],.62,this.wood[0])
  }
  hoof(){
    this.box(0,-5.45,0,1.75,5.6,1.62,0x9f805d);
    this.box(.23,-6.5,0,2.24,1.56,1.86,0x41312a)
  }
  boot(){
    this.box(0,-4.5,0,1.56,4.73,1.64,0x493835);
    this.box(.4,-5.7,0,2.42,1.5,1.75,0x332723)
  }
}

// (the ox's middle and the drover's place, px from the axle [ahead, aside])
const WAGON_TEAM={ox:24.5,man:[41,5.4]};

// Rigid parts share one instance batch per shape, including the faction-tinted covers.
class Wagons3D extends PropInstances3D{
  constructor(V){
    super(V);
    this.root=new THREE.Matrix4();this.turn=new THREE.Matrix4();this.cloth=new THREE.Color();
    this.visible=new Map();this.headings=new WeakMap()
  }
  build(key){
    const m=new WagonModel3D();
    m[key]();
    return {geo:m.geometry(),mat:this.solid}
  }
  begin(){super.begin();this.visible.clear()}
  heading(c){
    const last=this.headings.get(c),head=CARAVAN_HEAD.get(c);
    let angle=head?Math.atan2(-head[1],head[0]):c.dir<0?Math.PI:0;
    if(last){
      const x=c.x-last.x,z=c.y-last.z,d=Math.hypot(x,z);
      if(!d)return last.angle;
      if(d<TILE){
        const diff=Math.atan2(-z,x)-last.angle;
        angle=last.angle+Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,d/2.5)
      }
    }
    const pose=last||{matrix:new THREE.Matrix4()};
    pose.x=c.x;pose.z=c.y;pose.angle=angle;
    if(!last)this.headings.set(c,pose);
    return angle
  }
  static cargo(goods){
    let first,second;
    for(const id in goods){
      if(!(goods[id]>0))continue;
      if(!first||goods[id]>goods[first]){second=first;first=id}
      else if(!second||goods[id]>goods[second])second=id
    }
    return [first,second]
  }
  static package(id){
    if(id==='grain'||id==='wool'||id==='spice')return 'sack';
    if(id==='ale'||id==='milk'||id==='water')return 'barrel';
    return id==='timber'?'logs':'crate'
  }
  part(key,x=0,y=0,z=0,roll=0,size=1,tint=null){
    this.matrix.makeRotationZ(roll).scale(this.scale.setScalar(size)).setPosition(x,y,z).premultiply(this.root);
    if(tint)this.put(key,tint.r,tint.g,tint.b);
    else this.put(key)
  }
  load(goods){
    const [a,b]=Wagons3D.cargo(goods);
    if(!a)return;
    const left=Wagons3D.package(a),right=b?Wagons3D.package(b):goods[a]>4?left:null;
    this.part(left,-10,10.35,-2.53,0,left==='sack'?1.33:1);
    if(right)this.part(right,-9.8,10.35,2.53,0,right==='sack'?1.33:1);
    if(goods[a]>=10&&left!=='logs')this.part(left,-3.7,10.35,-1,0,1.3)
  }
  static foot(x,z,harbor){
    const y=liftAt(x,z),s=stand3(x,z);
    return [x+s[0],y+harbor.stand(x,z,y,s[1]),z+s[2]]
  }
  place(x,z,yaw,harbor,alone){
    const k=cvK(),dx=k*Math.cos(yaw),dz=-k*Math.sin(yaw),offset=alone?2.5:18.5;
    const [X,y,Z]=Wagons3D.foot(x-dx*offset,z-dz*offset,harbor);
    const [u,h,v]=Wagons3D.foot(x+dx*7,z+dz*7,harbor);
    const pitch=clamp(Math.atan2(h-y,Math.hypot(u-X,v-Z)),-.38,.38);
    this.root.makeRotationY(Math.atan2(Z-v,u-X)).multiply(this.turn.makeRotationZ(pitch));
    this.root.scale(this.scale.setScalar(k)).setPosition(X,y,Z)
  }
  /* the ox and its drover, models among the men (unit3d.js): it stands where the cart's pitch is read (place), so on the ground, going
     by the way it has gone (px); he at its head, in his owner's colour (caravans.js CARAVAN_ART look). false: not made yet, or
     everyone is a picture (then the plain ones are, team) */
  walkers(col,distance,moving){
    const M=World3D.tape?.units,k=cvK(),K=BEASTS3D.ox,W=WAGON_TEAM,o=Wagons3D.OX,d=Wagons3D.drover(col),e=this.root.elements,yaw=Math.atan2(e[2],e[0]);
    if(!M?.on||!WORLD3D.units.beasts||!M.store.body(o,0)||!M.store.body(d,0))return false;
    const at=(x,z)=>[e[0]*x+e[8]*z+e[12],e[1]*x+e[9]*z+e[13],e[2]*x+e[10]*z+e[14]],still=reducedMotion()?0:Time.t,[x,y,z]=at(W.ox,0);
    M.beasts.put(o,x,y,z,k,yaw,moving?'walk':'idle',moving?distance/(K.step[0]*k):still*.3,-Math.atan2(e[1],Math.hypot(e[0],e[2])));
    const [X,,Z]=at(W.man[0],W.man[1]),n=World3D.now,t=moving?distance/(4*WALK.foot*WALK.step):still/STAND.t,clip=moving?'walk':'idle';
    M.put(d,0,X,n?n.up+M.up(X,Z)-M.up(n.footX,n.footZ):M.up(X,Z),Z,k,yaw,clip,t,clip,t);return true
  }
  static OX={beast:'ox',coat:CARAVAN_ART.coat,ramp:true,v:0};
  static MEN=new Map();
  static drover(col){let L=this.MEN.get(col);if(!L)this.MEN.set(col,L={...CARAVAN_ART.look,eye:PEOPLE_EYE,team:col});return L}
  draw(kind,col,goods,distance,gait,moving=gait>0){
    const burnt=kind==='wreck',alone=kind!=='cart';
    this.part(kind);
    if(!burnt){
      this.cloth.set(cvMix(col,CARAVAN_ART.cover,CARAVAN_ART.mix));
      this.part('cover',0,0,0,0,1,this.cloth);
      this.load(goods)
    }
    const r=CARAVAN_ART.wheel[1];
    this.part('wheels',0,r,0,-distance/(r*cvK()));
    if(alone)return;
    if(this.walkers(col,distance,moving)){this.part('yoke',18.5);return}
    this.part('team',18.5);
    const stride=gait?Math.sin((gait-.5)*Math.PI*2/CARAVAN_ART.steps):0;
    for(const s of [-1,1]){
      const swing=s*stride;
      this.part('hoof',18,6.5,2.46*s,swing*.46);
      this.part('hoof',27,6.5,2.46*s,-swing*.46);
      this.part('boot',42.5,5.7,2+s*1.21,swing*.57)
    }
  }
  caravan(c,col,harbor){
    this.place(c.x,c.y,this.heading(c),harbor,false);
    this.draw('cart',col,c.goods,WALKED.get(c)||0,reducedMotion()?0:caravanGait(c));
    this.visible.set(c,this.headings.get(c).matrix.copy(this.root))
  }
  encounter(e,p,harbor){
    const alone=p.k!=='cart',move=!alone&&!p.o.at;
    this.place(p.x,p.y,p.face<0?Math.PI:0,harbor,alone);
    this.draw(p.k==='oldcart'?'abandoned':p.k,p.o.col||'#8a7a5a',{grain:2,tools:1},
      move?WALKED.get(e)||0:0,move&&!reducedMotion()?caravanGait(e):0)
  }
  // Cast through the ground under the pointer into the cart, ox and drover in local space.
  hit(c,x,z,cam){
    const model=this.visible.get(c);
    if(!model)return false;
    const ray=new THREE.Ray(new THREE.Vector3(x,up3(x,z),z),cam.getWorldDirection(new THREE.Vector3()));
    ray.recast(-500).applyMatrix4(new THREE.Matrix4().copy(model).invert());
    const box=new THREE.Box3();
    for(const [a,b] of Wagons3D.bounds){
      box.min.fromArray(a);box.max.fromArray(b);
      if(ray.intersectsBox(box))return true
    }
    return false
  }
  static bounds=[
    [[-12.5,0,-8],[12,24,8]],[[12,0,-5],[37,15,5]],[[39,0,-1.5],[46,16,6]]
  ]
}
