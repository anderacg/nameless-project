'use strict';

// One 32 px house plot, with the street at +y. Stock, furnishings and walls share one texture sheet.
class Shop3D extends Site3D{
  static roofs={vale:0xa94b32,karn:0x535c73,league:0x397078,sylvan:0x6ab39d,ashgor:0x905337};
  static colors={oak:0x885034,cut:0xcc9456,beam:0x54332b,iron:0x403844,blade:0xbcc6cf,brass:0xebb853,
    glass:0xe9aa5c,dark:0x2c2326,straw:0xdfab56,white:0xf4e4ba,red:0xbb3927,dirt:0x96724d};
  // The elves' own: dressed pale stone where others have posts and plaster, living wood, copper gone green (engine/build-sylvan.js).
  static elf={oak:0xcdbf9c,cut:0xe6dcc0,beam:0xb9b4a4,base:0x8f8c82,stone:0xd6d3c8,plaster:0xe6e3d9};
  constructor(t,l,live){
    super(l,[]);
    this.tier=t.T.fort?2:t.T.rural?0:1;
    this.col=live?facCol(t):t._memCol||facCol(t);
    const cul=holdingCulture(t);
    this.device=live&&t.owner&&BANNER_DEV[facDev(t.owner)]||BANNER_DEV.sword;
    this.colors={...Shop3D.colors,cloth:parseInt(this.col.slice(1),16),
      roof:Shop3D.roofs[cul]||Shop3D.roofs.vale,base:0x74675c,stone:cul==='karn'?0x78737a:0xad9e87,
      plaster:cul==='sylvan'?0xe0d6ac:0xdab580,ink:parseInt(devInk(this.col).D[0].slice(1),16)};
    this.elf=cul==='sylvan';
    if(this.elf)Object.assign(this.colors,Shop3D.elf);
    const angle=(l.yaw||0)*Math.PI/4;
    this.c=Math.round(Math.cos(angle));this.s=Math.round(Math.sin(angle))
  }
  point(x,y,h){return [2*x,2*y,2*h]}
  turn(x,y,h){return [this.c*x-this.s*y,h,this.s*x+this.c*y]}
  paint(f,u,v){
    const m=f.mat,col=this.colors[m],x=Math.floor(u/2),y=Math.floor(v/2);
    let k=.95+.09*hs(x,y,this.seed);
    if(m==='roof'&&this.elf){
      const i=Math.floor(u/8),e=u-8*i;
      k*=.86+.22*hs(i,Math.floor(v/13),this.seed);
      k*=e<1.3?1.32:e>6.9?.74:1
    }else if(m==='stone'||m==='roof'){
      const row=Math.floor(v/4),step=m==='stone'?9:5,i=Math.floor((u+row*step*.5)/step);
      k*=.83+.31*hs(i,row,this.seed);
      if(Math.floor(v)%4===0||Math.floor(u+row*step*.5)%step===0)k*=m==='stone'?.72:.8
    }else if(m==='oak'||m==='beam')k*=.81+.28*hs(x,Math.floor(v/10),this.seed);
    else if(m==='dirt')k*=.83+.28*hs(x,y,28);
    return [col>>16,col>>8&255,col&255].map(c=>Math.min(255,Math.round(c*k))).concat(m==='glass'?254:255)
  }
  // (the shop kind's own model on lot l)
  static model(kind,l){return kind==='lists'?Lists3D:kind==='tilt'?TiltYard3D:kind==='drill'?DrillGround3D:kind!=='stable'?Barracks3D:StableYard3D.fits(l)?StableYard3D:Stable3D}
  // (its footing, world px (march.js footCut): its faces laid as finish lays them, made by lay(l) alone; t, l its holding and lot)
  static footing(t,l,kind){const S=new (Shop3D.model(kind,l))(t,l,false),X=(l.x+l.n/2)*TILE,Y=(l.y+l.n/2)*TILE;S.lay(l);
    return footCut(S.out.flatMap(f=>{const P=f.P.map(([x,y,h])=>{const [a,u,b]=S.turn(x/2,y/2,h/2);return[X+a,Y+b,u]});return P.slice(2).map((p,i)=>[P[0],P[i+1],p])}))}
  // (buildSteps, each kind's own: its model a step at a time, buildingMeshSteps')
  build(...a){return PX.runSteps(this.buildSteps(...a))}
  *finish(V,l,lamp){
    const mesh=yield* buildingMeshSteps(V,this.out.sort((a,b)=>b.fh-a.fh),(f,u,v)=>this.paint(f,u,v),([x,y,h])=>this.turn(x/2,y/2,h/2));
    mesh.position.set((l.x+l.n/2)*TILE,0,(l.y+l.n/2)*TILE);
    const [x,y,z]=this.turn(...lamp);
    return {mesh,mount:{x,y,z,k:.78,angle:Math.atan2(-this.s,this.c)}}
  }
  window(x,y,h){
    const s=Math.sign(y);
    this.box(x-1.66,x+1.66,y-.16,y+.16,h-.37,h+3.45,'dark');
    for(const i of [-1,1]){
      const u=x+i*.57,v=y+s*.2;
      this.box(u-.41,u+.41,v-.05,v+.05,h,h+2.96,'glass')
    }
    this.box(x-1.87,x+1.87,y-.44,y+.44,h-.61,h-.21,'cut')
  }
  roof(left,right,h,rise){
    for(const s of [-1,1]){
      const y=-6+s*8.7;
      this.face([[left,-6,h+rise],[right,-6,h+rise],[right,y,h-.4],[left,y,h-.4]],'roof');
      this.box(left,right,y-.26,y+.26,h-1,h-.36,'beam');
      for(const x of [left,right])this.beam([x,y,h-.6],[x,-6,h+rise],.66,'cut')
    }
    for(const x of [left+.8,right-.8]){
      this.face([[x,-14.7,h-.4],[x,2.7,h-.4],[x,-6,h+rise]],'oak');
      this.box(x-.41,x+.41,-6.4,-5.6,h-.15,h+rise-.1,'beam')
    }
    this.box(left-.36,right+.36,-6.47,-5.53,h+rise-.3,h+rise+.54,'cut');
    if(this.elf)for(const x of [left,right])this.needle(x,-6,h+rise+.5)
  }
  // A gabled roof over the plan, its ridge along x, or along y with turned: eaves and verges o px out.
  gable({x0,x1,y0,y1},h,rise,turned,o=1.5){
    const at=turned?(a,b,z)=>[b,a,z]:(a,b,z)=>[a,b,z];
    const [a0,a1,b0,b1]=turned?[y0,y1,x0,x1]:[x0,x1,y0,y1],mid=(b0+b1)/2,half=(b1-b0)/2,fall=rise*o/half,top=h+rise;
    for(const s of [-1,1]){
      const b=mid+s*(half+o),r=[at(a0-o,mid,top),at(a1+o,mid,top),at(a1+o,b,h-fall),at(a0-o,b,h-fall)];
      this.face(r,'roof');
      this.face(r.map(([x,y,z])=>[x,y,z-.7]),'beam');
      this.beam(at(a0-o,b,h-fall-.35),at(a1+o,b,h-fall-.35),.75,'beam');
      for(const a of [a0-o,a1+o])this.beam(at(a,b,h-fall-.2),at(a,mid,top-.1),.8,'cut')
    }
    this.beam(at(a0-o-.3,mid,top+.1),at(a1+o+.3,mid,top+.1),1,'cut');
    if(this.elf)for(const a of [a0-o,a1+o])this.needle(...at(a,mid,top+.5))
  }
  // A round thing of eight staves: a tub, a barrel, a stump; full: what lies in it.
  tub(x,y,r,z0,z1,mat,full,r1=r){
    const at=(i,r,z)=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4),z];
    for(let i=0;i<8;i++)this.face([at(i,r,z0),at(i+1,r,z0),at(i+1,r1,z1),at(i,r1,z1)],mat);
    this.face(Array.from({length:8},(_,i)=>at(i,r1,z1)),full||mat)
  }
  // A heap: hay, muck.
  heap(x,y,r,h,mat){
    const n=9,at=(i,k,z)=>{const a=i*2*Math.PI/n,q=r*k*(.86+.26*hs(i%n,3,this.seed));return [x+q*Math.cos(a),y+q*Math.sin(a),z]};
    for(let i=0;i<n;i++){
      this.face([at(i,1,0),at(i+1,1,0),at(i+1,.72,h*.6),at(i,.72,h*.6)],mat);
      this.face([at(i,.72,h*.6),at(i+1,.72,h*.6),[x,y,h]],mat)
    }
  }
  bale(x,y,z,w,d,h){
    this.box(x-w,x+w,y-d,y+d,z,z+h,'hay');
    for(const s of [-.5,.5])this.box(x+s*w-.12,x+s*w+.12,y-d-.06,y+d+.06,z,z+h+.08,'straw')
  }
  // Posts and three rails from (x0, y0) to (x1, y1), along one axis.
  rails(x0,y0,x1,y1){
    const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/6.5)),r=.26;
    for(let i=0;i<=n;i++){
      const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;
      this.box(x-.45,x+.45,y-.45,y+.45,0,5.5+.4*hs(i,7,this.seed),'beam')
    }
    for(const z of [1.1,2.9,4.6])this.box(Math.min(x0,x1)-(x0===x1?r:0),Math.max(x0,x1)+(x0===x1?r:0),Math.min(y0,y1)-(y0===y1?r:0),Math.max(y0,y1)+(y0===y1?r:0),z,z+.55,'oak')
  }
  needle(x,y,h){
    const ring=(r,z)=>Array.from({length:5},(_,i)=>[x+r*Math.cos(i*1.257),y+r*Math.sin(i*1.257),z]);
    const rings=[[.5,h],[.68,h+.8],[.24,h+1.7],[.36,h+2.2],[.03,h+5.4]].map(r=>ring(...r));
    for(let j=1;j<rings.length;j++)for(let i=0;i<5;i++){
      const k=(i+1)%5;this.face([rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],'brass')
    }
  }
  banner(x,y,h,w,d,side=1){
    const r=w/2;
    if(side===1)this.box(x-r-.47,x+r+.47,y-(y<0?1.17:.39),y+.17,h,h+.5,'brass');
    this.face([[x-r,y,h],[x+r,y,h],[x+r,y,h-d+1.53],[x,y,h-d],[x-r,y,h-d+1.53]],'cloth');
    const [dx,dy]=devFit(this.device,5,5),k=w/6.64;
    this.device.forEach((row,j)=>[...row].forEach((c,i)=>{
      if(c==='.')return;
      const u=x+(i+dx-2.5)*k,v=h-1-(j+dy)*k;
      const a=y+side*.06;
      this.face([[u,a,v],[u+k,a,v],[u+k,a,v-k],[u,a,v-k]],'ink')
    }))
  }
  static hit(mesh,x,z,cam){
    const ray=new THREE.Raycaster(new THREE.Vector3(x,up3(x,z),z),cam.getWorldDirection(new THREE.Vector3()));
    ray.ray.recast(-500);mesh.updateMatrixWorld();
    return ray.intersectObject(mesh,false).length>0
  }
}
