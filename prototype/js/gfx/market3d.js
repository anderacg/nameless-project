'use strict';

// Local +Z faces the street. One small market lot is 16 units wide.
class TimberModel3D extends PropBatch3D{
  static wood=[[0x6a3927,0x975531,0xc17e46,0xe2ab65],[0x56372c,0x85523a,0xb17b52,0xd9ab7c],[0x4a3430,0x744632,0x9a6040,0xc89159]];
  constructor(v){
    super();this.v=v;this.wood=TimberModel3D.wood[v%3];this.iron=0x403a3d
  }
  box(x,y,z,w,h,d,c){
    const ring=b=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w/2,b,z+j*d/2]);
    const a=ring(y),b=ring(y+h);
    this.belt(a,b,[c]);this.face(c,b);this.face(c,a.reverse())
  }
  beam(a,b,w,c){
    const T=THREE,u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u).normalize();
    const e=new T.Vector3(0,0,1).cross(d).normalize(),f=d.clone().cross(e);
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(e,i*w/2).addScaledVector(f,j*w/2).toArray());
    const A=ring(u),B=ring(v);
    this.belt(A,B,[c]);this.face(c,A.reverse());this.face(c,B)
  }
  lathe(x,y,z,profile,colors,n=10){
    let a;
    for(const [h,r] of profile){
      const b=Array.from({length:n},(_,i)=>{const t=-Math.PI*2*i/n;return [x+r*Math.cos(t),y+h,z+r*Math.sin(t)]});
      if(a)this.belt(a,b,colors);else this.face(colors[0],b.slice().reverse());
      a=b
    }
    this.face(colors[0],a)
  }
}

class MarketModel3D extends TimberModel3D{
  static cloth=[0xb43834,0x326693,0x397763,0xc57c25];
  static fruit=[0xd6472f,0x95b035,0xffb634,0x884568];
  barrel(){
    const [dark,oak,gold]=this.wood;
    this.lathe(0,0,0,[[0,1.85],[2.8,2.21],[5.6,1.85]],[oak,gold,oak,oak,gold,dark,gold,oak,gold,oak]);
    for(const y of [.35,2.65,4.95]){
      const r=y===2.65?2.29:2.04;
      this.lathe(0,y,0,[[0,r],[.32,r]],[this.iron,0x645956,this.iron])
    }
    for(const x of [-.88,0,.88])this.box(x,5.6,0,.81,.09,x?2.68:3.44,gold);
    this.box(.55,5.69,.7,.33,.12,.33,dark)
  }
  crate(){
    const [dark,oak,gold,edge]=this.wood;
    this.box(0,0,0,4,3.92,4,dark);
    for(let i=-1;i<=1;i++){
      this.box(0,.33+(i+1)*1.12,0,4.1,1.04,4.1,i?oak:gold);
      this.box(1.19*i,3.92,0,1.11,.1,3.85,i?gold:oak)
    }
    for(const s of [-1,1]){
      for(const v of [-1,1])this.box(1.98*s,0,1.98*v,.44,4.12,.44,gold);
      for(const y of [.04,3.68]){
        this.box(0,y,2.11*s,4.24,.44,.28,edge);this.box(2.11*s,y,0,.28,.44,4.24,gold)
      }
      this.beam([-1.77*s,.46,2.12*s],[1.77*s,3.68,2.12*s],.39,gold);
      for(const x of [-1.86,1.86])this.box(x,3.78,2.27*s,.22,.22,.08,this.iron)
    }
  }
  sack(){
    this.lathe(0,0,0,[[0,1.25],[1.14,1.77],[2.55,1.37],[3,.46],[3.58,.69]],[0xd9b780,0xc99e63,0xe4c791],7);
    this.lathe(0,2.97,0,[[0,.55],[.23,.56]],[this.wood[0]],7)
  }
  wheel(z){
    const [dark,oak,gold]=this.wood,s=Math.sign(z);
    const ring=(r,h)=>Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [-.85+Math.cos(a)*r,2.74+Math.sin(a)*r,z+h*s]});
    for(const [inner,outer,color] of [[2.13,2.53,oak],[2.53,2.74,this.iron]]){
      const a=ring(inner,-.28),b=ring(outer,-.28),c=ring(outer,.28),d=ring(inner,.28);
      this.belt(a,b,[color]);this.belt(b,c,[color]);this.belt(c,d,[color]);this.belt(d,a,[color])
    }
    const rim=ring(2.22,0);
    for(let i=0;i<12;i+=4)this.beam(rim[i],rim[i+12],.29,gold);
    this.box(-.85,2.16,z,1.14,1.14,1,oak);
    this.box(-.85,2.45,z+s*.55,.58,.58,.21,dark)
  }
  cart(){
    const [dark,oak,gold]=this.wood;
    this.box(-.85,2.34,0,.72,.74,7.6,dark);
    this.box(-1.1,3,0,8.3,.52,5.62,oak);
    for(const s of [-1,1]){
      this.wheel(s*3.37);
      this.beam([2,3,s*1.83],[7.39,.29,s*1.83],.49,gold);
      for(const x of [-4.96,2.74])this.box(x,3.15,s*2.64,.44,2.82,.44,dark);
      for(const y of [3.57,4.74]){
        this.box(-1.1,y,2.65*s,8.44,.77,.28,y>4?gold:oak);
        this.box(-1.1+s*3.99,y,0,.28,.77,5.24,oak)
      }
    }
    if(this.v===1)for(const z of [-1.05,1.05])this.box(-1.2,3.53,z,6.8,2.44,1.94,0xd29a41);
    else for(const x of [-2.96,.74])this.lathe(x,3.53,0,[[0,1.44],[1.5,1.69],[2.38,1.28],[2.92,.5]],this.v?[0x987344,0xbb8446]:[0xdbc892,0xc3a366],7)
  }
  stall(){
    const [dark,oak,gold,edge]=this.wood,c=MarketModel3D.cloth[this.v];
    for(const x of [-6,6])for(const z of [-3.56,3.56]){
      this.box(x,0,z,.59,9.1,.59,oak);
      this.box(x,0,z,.84,.78,.84,dark);
      this.beam([x,6.62,z],[x*.69,8.56,z],.4,gold)
    }
    for(const z of [-3.56,3.56])this.box(0,8.37,z,12.8,.58,.59,dark);
    this.box(0,0,3,11.52,3.18,2.5,dark);
    for(let i=0;i<9;i++)this.box((i-4)*1.26,.14,4.28,1.18,2.92,.18,i%3?oak:gold);
    this.box(0,3.18,3.49,12,.38,3.65,edge);
    for(let j=0;j<3;j++){
      const x=(j-1)*3.72;
      this.box(x,3.56,3.63,3.55,.48,2.81,oak);
      for(let i=0;i<6;i++)this.lathe(x+(i%3-1)*1.05,4,3.09+(i>>1)*1.15,[[0,.42],[.52,.55],[.97,.29]],[MarketModel3D.fruit[(this.v+j)%4]],5)
    }
    for(let i=0;i<11;i++){
      const x=-7.15+i*1.3,col=i%2?0xffedca:c;
      const row=(y,z)=>[[x,y,z],[x+1.3,y,z]];
      const a=row(8.95,-4.6),b=row(11.3,-.8),d=row(9.5,1.9),e=row(8.9,4.62),f=row(i%2?8.03:7.72,4.76);
      for(const [u,v] of [[a,b],[b,d],[d,e],[e,f]])this.face(col,[u[0],v[0],v[1],u[1]])
    }
  }
  signpost(){
    const [dark,oak,gold,edge]=this.wood;
    this.box(0,0,0,1,11,1,oak);
    for(const y of [.28,1.16,10.34])this.box(0,y,0,1.25,.35,1.25,this.iron);
    for(const s of [-1,1]){
      const y=s>0?9.06:6.43;
      const ring=z=>[[-1.58,-.89],[4.19,-.89],[5.43,0],[4.19,.89],[-1.58,.89]].map(([x,h])=>[x*s,y+h,z]);
      const a=ring(.46),b=ring(.96);
      this.belt(a,b,[dark]);this.face(oak,a);this.face(s>0?gold:edge,b);
      this.box(0,y-.16,1.02,.31,.31,.19,this.iron);
      for(const x of [1.27,2,2.72])this.box(s*x,y-.33,1,.37,.65,.12,dark)
    }
  }
  board(){
    const [dark,oak,gold]=this.wood;
    for(const x of [-4.55,4.55]){
      this.box(x,0,0,.88,9.64,.91,oak);this.box(x,0,0,1.18,.91,1.17,this.iron)
    }
    for(let i=0;i<4;i++)this.box(0,3.2+i*1.52,.09,8.42,1.46,.47,i%2?dark:oak);
    for(const y of [2.88,9.22])this.box(0,y,.17,10.56,.42,.86,gold);
    for(const s of [-1,1])this.face(0x643635,[[-5.62,9.59,s*1.52],[5.62,9.59,s*1.52],[5.62,10.45,0],[-5.62,10.45,0]]);
    for(const [x,y,h] of [[-2.77,4.87,3.49],[0,4.09,3.62],[2.64,5.38,3.01]]){
      this.box(x,y,.42,2.19,h,.15,x===0?0xf8dfa6:0xead19a);
      for(let j=0;j<3;j++)this.box(x,y+h-1-j*.47,.53,j===2?.88:1.44,.17,.09,0x835841);
      this.box(x,y+h-.44,.57,.44,.44,.18,0xa32d25)
    }
  }
}

class Market3D extends PropInstances3D{
  static types=new Set(['stall','cart','crates','barrels','signpost','haystack','woodpile']);
  constructor(...args){super(...args);this.fences=new Fences3D(this)}
  begin(){super.begin();this.fences.begin()}
  build(key){
    const [name,v]=key.split(':');
    const Model=StreetModel3D.types.has(name)?StreetModel3D:HarvestModel3D.types.has(name)?HarvestModel3D:
      CountryModel3D.types.has(name)?CountryModel3D:TradeModel3D.types.has(name)?TradeModel3D:MarketModel3D;
    const model=new Model(+v);
    model[name]();
    return {geo:model.geometry(),mat:this.solid}
  }
  place(type,x,y,z,seed=0,k=1,yaw=0){
    const a=-yaw*Math.PI/4;
    if(StreetModel3D.types.has(type)){
      this.add(type,x,y,z,k,a,k,.88+hs(seed,0,84)*.19);
      return
    }
    const c=Math.cos(a)*k,s=Math.sin(a)*k;
    const part=(name,u=0,h=0,v=0,size=1,turn=0,i=0)=>{
      const rnd=hs(seed,i,82),variant=Math.floor(rnd*(name==='stall'?4:3)),tint=.82+hs(seed,i,84)*.26;
      this.add(name+':'+variant,x+c*u+s*v,y+h*k,z+c*v-s*u,k*size,a+turn,k*size,tint)
    };
    if(type==='barrels'||type==='crates'){
      const box=type==='crates';
      for(const i of [-1,1])part(box?'crate':'barrel',i*2.56,0,-.65,1,i*.055,i);
      if(box)part('crate',hs(seed,2,80)*2-1,4.13,-.68,.87,.16);
      else part('barrel',0,0,3.49,.75+hs(seed,3,80)*.2,.18)
    }else part(type)
  }
  // (a piece's footing, world px (march.js footCut, lotFooting): its models as place stands them at (x, z), cut at a man's height;
  //  each model's triangles [x, up, z] kept once a key (shapes))
  static shapes=new Map();
  static footing(type,x,z,seed,k,yaw=0){const T=[],rec={add:(key,X,Y,Z,s=1,a=0,h=s)=>{const c=Math.cos(a),n=Math.sin(a);for(const t of Market3D.shape(key))T.push(t.map(([u,v,w])=>[X+(u*c+w*n)*s,Z+(w*c-u*n)*s,v*h]))}};
    Market3D.prototype.place.call(rec,type,x,0,z,seed,k,yaw);return footCut(T)}
  static shape(key){let T=Market3D.shapes.get(key);if(T)return T;const g=Market3D.prototype.build.call({},key).geo,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count;T=[];
    for(let i=0;i+2<n;i+=3){const t=[];for(let j=0;j<3;j++){const q=ix?ix.getX(i+j):i+j;t.push([p.getX(q),p.getY(q),p.getZ(q)])}T.push(t)}Market3D.shapes.set(key,T);return T}
  goods(d){
    for(const p of d.cv.goods){
      const x=d.x+p.x,z=d.y+p.z;
      this.place(p.kind,x,up3(x,z),z,d.lot+p.x*2,p.k??.74)
    }
  }
  // Keep the plan's outer bounds for signs and braziers, even when the yard pieces draw separately.
  // (buildingSteps: a step at a time, modelMeshSteps')
  static building(...a){return PX.runSteps(this.buildingSteps(...a))}
  static* buildingSteps(V,m,x,z,n,U,style=Fort3D,up=h=>h){
    const pieces=m?.placements?.filter(p=>this.types.has(p.type))||[];
    if(!pieces.length&&!m?.yardParts)return yield* modelMeshSteps(V,m,x,z,n,U,style,up);
    const ids=new Set(pieces.map(p=>p.id)),q=n/m.cell,bounds=new THREE.Box3(),v=new THREE.Vector3();
    const parts=(m.yardParts||[]).filter(p=>!ids.has(p.name.split('.')[0]));
    const replaced=new Set(parts.map(p=>p.name));
    const detail={faces:(model,faces)=>{
      for(const f of faces)for(const [u,d,h] of f.P)bounds.expandByPoint(v.set(u*q,h*q,d*q/PX.MODEL_CAMERA.depth));
      return style.faces(model,faces.filter(f=>!ids.has(f.part?.split('.')[0])&&!replaced.has(f.part?.slice(0,f.part.lastIndexOf('.')))))
    }};
    const mesh=yield* modelMeshSteps(V,m,x,z,n,U,detail,up);
    if(!mesh)return null;
    const a=m.yaw*Math.PI/4,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    const k=q*m.detail*Math.min(m.scale.u,m.scale.v),point=([x,z])=>{
      const u=Math.round(x*m.scale.u*m.detail),d=Math.round(z*m.scale.v*m.detail);
      return [q*(c*u-s*d),q*(s*u+c*d)]
    };
    mesh.userData.court=bounds;
    const items=mesh.userData.market=[],rails=mesh.userData.rails=[];
    const tables=m.type==='tavern'?StreetModel3D.tables(parts):[];
    for(const p of [...pieces,...parts,...tables]){
      if(p.k==='fence'){rails.push(...Fences3D.plan(p,point,k));continue}
      const [x,z]=point(p.at),y=up(q*Math.round((p.lift||0)*m.scale.z*m.detail));
      const type=p.type==='bench'?StreetModel3D.seat(m):p.type==='hay'?'stook':p.type;
      items.push({type,x,y,z,yaw:m.yaw+2*(p.face||0),k:k*(p.s||2)/2,seed:p.seed??m.seed+items.length})
    }
    return mesh
  }
  yard(mesh){
    const P=mesh.position;
    for(const p of mesh.userData.market)this.place(p.type,P.x+p.x,P.y+p.y,P.z+p.z,p.seed,p.k,p.yaw);
    for(const [x,z,X,Z,k] of mesh.userData.rails)this.fences.run(P.x+x,P.z+z,P.x+X,P.z+Z,k,()=>P.y)
  }
  lot(l,x,z,n,lift){
    this.place(l.type,x,lift(x,z),z,l.seed,n/16,l.yaw||0)
  }
  // (returns where its notice board stands on the ground, none without one: its badge on the map, world/holdspots.js)
  hall(mesh,seed,k,lift,jobs){
    const geo=mesh.geometry;
    if(!geo.boundingBox)geo.computeBoundingBox();
    const {min,max}=mesh.userData.court||geo.boundingBox,P=mesh.position,z=P.z+max.z+2*k;
    let board=null;
    for(const side of [-1,1]){
      if(side<0&&!jobs)continue;
      const x=P.x+(min.x+max.x)/2+side*Math.max(9*k,(max.x-min.x)/2-4*k);
      this.place(side<0?'board':'signpost',x,lift(x,z),z,seed,k,side*.25);
      if(side<0)board={x,y:z}
    }
    return board
  }
}
