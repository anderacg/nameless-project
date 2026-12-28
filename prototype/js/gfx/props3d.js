'use strict';

// A 64 px sheet of 16 px tiles. Nearest sampling keeps the grain fixed to each surface as the camera turns.
class PropArt3D{
  static stone={grey:0,cold:1,sand:2};
  static moss=3;
  static snow=4;
  static end=8;
  // Stone (0–2), moss and snow (3–4), bark (5–7), end grain (8). Leaves (13), fruit (14) and a white tile (15).
  static colors=[
    [0x525053,0x716f70,0x858481,0x96958c,0xaea999],
    [0x414454,0x5d6371,0x767f8a,0x909cab,0xacbaca],
    [0x79412c,0x9c573a,0xb8774e,0xd09262,0xe6ad7c],
    [0x353f26,0x48572a,0x647439,0x809049,0x9da959],
    [0x8296ac,0xa8bace,0xcad8e5,0xe0ecf4,0xf4f9ff],
    [0x39261c,0x543521,0x754a2b,0x8f6036,0xad7947],
    [0x2c2424,0x493731,0x614938,0x836347,0x9f805a],
    [0x463c35,0x746453,0xb8aa8a,0xd6c7a4,0xe4debf],
    [0x55311f,0x87512c,0xaf7039,0xdba35a,0xf0c583]
  ];
  static sheet(){
    if(this.cv)return this.cv;
    const cv=this.cv=mkcv(64,64),g=cv.getContext('2d'),im=g.createImageData(64,64);
    im.data.fill(255);
    for(let t=0;t<=14;t++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const i=4*((t%4)*16+x+64*((t>>2)*16+y)),p=hs(x,y,621),q=hs(x>>1,y>>1,622);
      let m=t,k=2;
      if(t>=13){
        const light=hs(x>>1,(y+(x&1))>>1,629)*.4+.2*q+.4*p;
        const grey=light<.23?166:light<.38?203:light<.56?227:255;
        const fruit=t===14&&x>1&&x<14&&y>1&&y<14&&hs(x,y,627)<.045;
        im.data[i]=fruit?255:grey;im.data[i+1]=im.data[i+2]=fruit?54:grey;
        continue
      }
      if(t===8){
        const u=x-7.5,v=y-8.5,d=Math.hypot(u,v)+.44*p;
        k=d>6.8?0:d>5.7?1:d<1.5||d>3.8&&d<4.8?2:d>5?4:3;
        if(u>1&&Math.abs(v+Math.floor(u/3))<.6)k=1
      }else if(t>=5&&t<=7){
        const streak=hs(x>>2,y,624);
        k=streak<.22?1:streak<.71?2:3;
        if(t===7)k=hs(x,y>>2,625)<.075?0:q<.32?2:3;
        else if(y%5===1&&streak<.48||x===11&&y>=8&&y<11)k=0;
        if(p>.88)k++
      }else{
        // Stones with moss or snow along the crest (9–10), bark with uneven cover (11–12).
        if(t>=9&&t<=10)m=y<2+Math.floor(q*6+p*2)?t-6:t-9;
        if(t>=11)m=y>5+Math.floor(q*6+p*3)?(t===11?6:7):t-8;
        const grain=hs(x>>2,y>>2,626)*.45+q*.56+p*.34;
        k=grain<.43?1:grain>.89?3:2;
        if(p<.053)k--;else if(p>.94)k++;
        if(m<3&&y<9&&x===6+(y>>2)-(y>6?2:0))k=y<4?0:1;
        if(m<3&&p>.975)k=4
      }
      const c=this.colors[m][k];im.data[i]=c>>16;im.data[i+1]=(c>>8)&255;im.data[i+2]=c&255
    }
    g.putImageData(im,0,0);return cv
  }
}

// Static scenery shares a single draw per chunk or room. Coordinates are scene pixels at the prop's foot.
class PropBatch3D{
  constructor(){this.pos=[];this.col=[];this.idx=[];this.uv=[];this.tint=new THREE.Color()}
  face(rgb,P,tile=15,uv){
    const i=this.pos.length/3,c=this.tint.setHex(rgb);
    for(let j=0;j<P.length;j++){
      const [u,v]=uv?uv[j]:[.5,.5];
      this.pos.push(...P[j]);this.col.push(c.r,c.g,c.b);
      this.uv.push(((tile%4)*16+.5+15*u)/64,1-((tile>>2)*16+.5+15*v)/64)
    }
    for(let j=2;j<P.length;j++)this.idx.push(i,i+j-1,i+j)
  }
  belt(A,B,colors){
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      this.face(colors[i%colors.length],[A[i],A[j],B[j],B[i]])
    }
  }
  // Sides, width, depth, height and crown width for the slab, boulder, shard, split rock and cluster.
  static shapes=[
    [7,1,.74,.42,.8],[8,.96,.87,.8,.44],[5,.84,.67,1.08,.34],
    [6,.68,.79,.97,.64],[7,.74,.76,.76,.46]
  ];
  rock(x,y,up,w,h,clim){
    const look=WORLD_FLORA.look[clim]||WORLD_FLORA.look.grass,rand=i=>hs(x,y,633+i);
    const form=Math.floor(rand(0)*PropBatch3D.shapes.length),[sides,width,depth,height,cap]=PropBatch3D.shapes[form];
    const stone=PropArt3D.stone[look.rock];
    const cover=look.snow?PropArt3D.snow:rand(1)<look.moss*.46?PropArt3D.moss:stone;
    const angle=rand(2)*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
    const chunk=(dx,dz,W,D,H,n,k,seed,top)=>{
      const base=[],rim=[],head=[],uv=[],lean=(rand(seed)-.5)*(1-k)*.65,tilt=(rand(seed+1)-.5)*.82;
      const point=(u,v,z)=>[x+w*((dx+u)*c-(dz+v)*s),up+h*z,y+w*((dx+u)*s+(dz+v)*c)];
      for(let i=0;i<n;i++){
        const a=(i+rand(seed+2))*(2*Math.PI/n),r=.38+.12*rand(seed+3+i),u=r*Math.cos(a),v=r*Math.sin(a);
        const shoulder=.77+.21*rand(seed+12+i),chip=1-.17*rand(seed+20+i);
        base.push(point(W*u*1.06,D*v*1.06,-.16*H));
        rim.push(point(W*(u*shoulder+.45*lean),D*v*shoulder,H*(.23+.42*rand(seed+28+i))));
        head.push(point(W*(u*k*chip+lean),D*v*k*chip,H*(.89+tilt*u*chip)));
        uv.push([.5+u,.5+v])
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n,a=rand(seed+3+i)*.45,b=a+.54;
        this.face(0xbdb9b5,[base[i],base[j],rim[j],rim[i]],stone,[[a,1],[b,1],[b,.11],[a,.11]]);
        const tile=top===stone||rand(seed+12+i)<.22?stone:top+6;
        this.face(i%3===1?0xd1cdca:0xf0efec,[rim[i],rim[j],head[j],head[i]],tile,[[a,.9],[b,.9],[b,0],[a,0]])
      }
      this.face(0xffffff,head,top,uv)
    };
    chunk(form>=3?-.13:0,0,width,depth,height,sides,cap,8,cover);
    if(form===3)chunk(.24,.04,.48,.68,.64,5,.68,48,stone);
    if(form===4||rand(3)<.35)chunk(.33,.14,.38,.43,.32,5,.41,88,stone);
    if(form===4)chunk(.14,-.31,.36,.3,.44,5,.35,128,cover)
  }
  // The angle a log's model lies at on the ground; what walks round it reads it too (world/ground.js solidDiscs).
  static logTurn(x,y,v){return (v+hs(x,y,741+v*23))*Math.PI/8}
  log(x,y,up,n,v,scale,clim){
    const look=WORLD_FLORA.look[clim]||WORLD_FLORA.look.grass,rand=i=>hs(x,y,741+v*23+i);
    const a=PropBatch3D.logTurn(x,y,v),c=Math.cos(a),s=Math.sin(a),r=(4+(v&1))*scale*(.44+.12*rand(1));
    const half=n*scale/2,bark=look.snow?7:5+Math.floor(rand(2)*3),moss=rand(3)<.49*look.moss;
    const point=(u,v,h)=>[x+c*u-s*v,up+r*.83+h,y+s*u+c*v];
    const ring=(side,rad)=>Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4,split=side<0&&v%3!==0?rand(i+4)*r*.94:0;
      return point(side*(half-split),rad*Math.cos(a),rad*Math.sin(a))
    });
    const A=ring(-1,r*1.08),B=ring(1,r*.88);
    for(let i=0;i<8;i++){
      const j=(i+1)%8,cover=i<3&&(look.snow||moss),tile=cover?(look.snow?12:11):bark;
      const u=cover?Math.abs(i-1)*.31:(i%4)*.25,d=cover ? .31 : .25;
      const lo=i===0?u+d:u,hi=i===0?u:u+d;
      this.face(i>3?0xb4aaa1:0xffffff,[A[i],B[i],B[j],A[j]],tile,[[0,lo],[1,lo],[1,hi],[0,hi]])
    }
    const cut=Array.from({length:8},(_,i)=>[.5+.5*Math.cos((i+.5)*Math.PI/4),.5+.5*Math.sin((i+.5)*Math.PI/4)]);
    this.face(0xfff4db,B,PropArt3D.end,cut);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      this.face(0xe3c596,[point(-half+r*.48,0,0),A[i],A[j]],PropArt3D.end,[[.5,.5],cut[i],cut[j]])
    }
    const branches=[0,1,1,2][v%4];
    for(let j=0;j<branches;j++){
      const at=half*(j ? .44 : rand(12)*.65-.55),dir=j?-1:1,len=r*(1.36+.78*rand(13+j));
      const branch=(h,size)=>Array.from({length:5},(_,i)=>{
        const a=i*Math.PI*2/5;
        return point(at+size*Math.cos(a)+h*.3,dir*h*.46+size*Math.sin(a),h)
      });
      const root=branch(.32*r,.49*r),tip=branch(len,.29*r);
      this.belt(root,tip,bark===7?[0x746453,0xb8aa8a,0xd6c7a4]:[0x4a3021,0x67432e,0x855a37]);
      this.face(0xd6a061,tip)
    }
  }
  chest(x,y){
    const wood=[0x4b2e1d,0x915126,0x72401e,0xac6830,0x54331f,0xb5763b,0x955026,0x663617,0x61341e],iron=[0x383437];
    const profile=(u,k)=>[[-4,0],[4,0],[4,2],[4,4],[4,5],[4,6],[2.5,8],[0,8.6],[-2.5,8],[-4,6]].map(([v,z])=>[x+u,z*k,y+v*k]);
    const a=profile(-7,1),b=profile(7,1);
    this.belt(a,b,wood);this.face(0x70401f,a.slice().reverse());this.face(0x824727,b);
    for(const u of [-5,5]){
      const l=profile(u-.72,1.055),r=profile(u+.72,1.055);
      this.belt(l,r,iron);this.face(iron[0],l.slice().reverse());this.face(iron[0],r)
    }
    const box=(u,w,z,h,d,c)=>{
      const row=f=>[[x+u-w,f,y-4-d],[x+u+w,f,y-4-d],[x+u+w,f,y+4+d],[x+u-w,f,y+4+d]];
      this.belt(row(z),row(z+h),[c]);this.face(c,row(z+h))
    };
    box(0,7.1,0,.8,.12,iron[0]);box(0,7.13,4.2,.85,.15,0xd29844);
    this.face(0xffcd58,[[x-1.15,3.1,y+4.3],[x+1.15,3.1,y+4.3],[x+1.15,6,y+4.3],[x-1.15,6,y+4.3]]);
    this.face(iron[0],[[x-.3,3.7,y+4.4],[x+.3,3.7,y+4.4],[x+.3,4.8,y+4.4],[x-.3,4.8,y+4.4]])
  }
  geometry(){
    const T=THREE,g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.idx);g.computeVertexNormals();return g
  }
  mesh(V,U){
    if(!this.idx.length)return null;
    const T=THREE,m=new T.Mesh(this.geometry(),V.veiled(new T.MeshLambertMaterial({map:V.tex(PropArt3D.sheet()),vertexColors:true,side:T.DoubleSide}),U));
    m.castShadow=m.receiveShadow=true;return m
  }
}

// Shared instance buffers for repeated solid props and their effects.
class PropInstances3D{
  constructor(V,scene=V.scene,U=V.veilU){
    this.scene=scene;this.groups=new Map();this.matrix=new THREE.Matrix4();this.scale=new THREE.Vector3();
    this.solid=V.veiled(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),U,true,true);
  }
  begin(){for(const g of this.groups.values())g.n=0}
  add(key,x,y,z,size=1,angle=0,h=size,tint=1,green=tint,blue=tint){
    this.matrix.makeRotationY(angle).scale(this.scale.set(size,h,size)).setPosition(x,y,z);
    this.put(key,tint,green,blue)
  }
  put(key,tint=1,green=tint,blue=tint){
    let g=this.groups.get(key);
    if(!g){
      g=this.build(key);g.n=0;
      this.groups.set(key,g)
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
      m=g.mesh=next;m.receiveShadow=g.mat===this.solid;m.castShadow=m.receiveShadow&&!g.noShadow;
      this.scene.add(m)
    }
    m.setMatrixAt(i,this.matrix);m.instanceColor.setXYZ(i,tint,green,blue)
  }
  end(){
    for(const {mesh:m,n} of this.groups.values()){
      m.count=n;m.visible=n>0;
      if(!n)continue;
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;cullBy(m)
    }
  }
}
