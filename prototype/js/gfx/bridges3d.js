'use strict';

// The fitted picture uses fine pixels. The model uses map pixels along the road, starting at the first bank.
class BridgeSpan3D{
  static cache=new WeakMap();
  static of(b){
    let span=BridgeSpan3D.cache.get(b.pr);
    if(!span){span=new BridgeSpan3D(b);BridgeSpan3D.cache.set(b.pr,span)}
    return span
  }
  static profile(b){return BridgeSpan3D.of(b).p}
  constructor(b){
    const K=WORLD3D.bridge,p=b.pr,r=p.r,stair=WORLD_WAYS.bridge.stair;
    this.navigable=!!b.c?.tiles?.some(i=>isWater(i%MW,Math.floor(i/MW)));
    this.w=b.hw;
    const mid=(p.lo+(p.sA+p.sB)/2)/r;
    this.water=up3(b.mx+b.ux*mid,b.my+b.uy*mid);
    // Use the existing bank run first. Extend only if the ramps would narrow the opening.
    const crown=b.stone?1.5:1.6;
    const rise=this.navigable?Math.max(0,this.water+K.clear+K.under+crown+(b.stone?2.5:0)-p.DL/r):0;
    const run=rise*stair.tread/stair.rise,flat=(p.sB-p.sA)/r;
    const extra=this.navigable?Math.max(-run,(K.channel+4-flat)/2):0;
    this.p={...p,lo:p.lo-(run+extra)*r,hi:p.hi+(run+extra)*r,
      sA:p.sA+run*r,sB:p.sB+(run+2*extra)*r,DL:p.DL+rise*r,cw:b.hw*r};
    this.start=this.p.lo/r;
    this.length=(this.p.hi-this.p.lo)/r;
    this.top=this.p.DL/r-K.under;
    this.a=this.p.sA/r;this.b=this.p.sB/r;
    const edge=Math.min(2,(this.b-this.a)*.12);
    this.left=this.a+edge;this.right=this.b-edge;
    const bays=this.navigable?1:Math.ceil((this.right-this.left)/(b.stone?K.arch:K.pile));
    this.piers=Array.from({length:bays+1},(_,i)=>this.left+(this.right-this.left)*i/bays)
  }
  height(x){return bridgeH(this.p,x*this.p.r)/this.p.r-WORLD3D.bridge.under}
  // Lower edge of the stone vault, or the bottom of the timber stringers.
  soffit(x,stone){
    if(!stone)return this.top-1.6;
    const width=this.piers[1]-this.left,u=((x-this.left)/width)%1;
    const depth=Math.min(width*.37,Math.max(.4,this.top-this.water-1.8));
    return this.top-1.5-depth*(1-Math.sqrt(Math.max(0,4*u*(1-u))))
  }
}

class BridgeModel3D extends TimberModel3D{
  constructor(b,s){
    super(1);this.s=s;this.w=s.w;this.contacts=[];
    const w=s.w,[dark,oak,gold]=this.wood;
    this.base=Math.min(s.water,s.height(0),s.height(s.length))-WORLD3D.bed.deep;
    for(const [x,X] of [[0,s.a],[s.a,s.b],[s.b,s.length]]){
      if(X-x<.001)continue;
      const y=s.height(x),Y=s.height(X);
      if(x!==s.a){
        if(b.stone)this.abutment(x,X,y-.72,Y-.72);
        else this.ramp(x,X,y,Y)
      }
      this.slab(x,X,y-.72,Y-.72,y-.03,Y-.03,w,b.stone?0xbeb5a6:gold,b.stone?0x827969:dark);
      for(const side of [-1,1]){
        const z=side*(w-.37),r=WORLD3D.bridge.rail;
        if(b.stone){
          const n=Math.ceil((X-x)/4);
          for(let j=0;j<n;j++){
            const a=x+(X-x)*j/n,c=x+(X-x)*(j+1)/n,u=s.height(a),v=s.height(c);
            this.slab(a,c,u-.06,v-.06,u+r-.52,v+r-.52,.51,j%2?0x988e81:0xa49a8e,0x897e72,z);
          }
          this.slab(x,X,y+r-.52,Y+r-.52,y+r,Y+r,.62,0xc8bfae,0x998c79,z);
        }else{
          const n=Math.ceil((X-x)/6);
          for(let j=0;j<n;j++){
            const u=x+(X-x)*j/n;
            this.box(u,s.height(u)-.6,z,.72,r+1,.72,oak)
          }
          if(X===s.length)this.box(X,Y-.6,z,.72,r+1,.72,oak);
          for(const d of [r*.45,r])this.beam([x,y+d,z],[X,Y+d,z],.42,d===r?gold:oak)
        }
      }
    }
    if(b.stone)this.masonry();
    else this.trestles()
  }
  // A sloping band with closed ends. The top of the roadway has its own textured surface.
  slab(x,X,l,L,h,H,w,color,shade,z=0){
    const a=[[x,l,z-w],[x,l,z+w],[X,L,z+w],[X,L,z-w]];
    const b=[[x,h,z-w],[x,h,z+w],[X,H,z+w],[X,H,z-w]];
    this.belt(a,b,[shade,color,shade,color]);this.face(color,b);this.face(shade,a.reverse())
  }
  abutment(x,X,y,Y){
    const w=this.w-.14;
    this.slab(x,X,this.base,this.base,y,Y,w,0x75695f,0x655f5a);
    const slope=(Y-y)/(X-x),blocks=[0xa69988,0x908577,0x9f9387,0x847970];
    for(let row=0;row<Math.ceil(Math.abs(Y-y)/1.7);row++){
      const lo=Math.min(y,Y)+row*1.7,hi=Math.min(Math.max(y,Y),lo+1.56);
      for(let i=0,a=x-(row%2)*1.9;a<X;i++,a+=3.8){
        const l=Math.max(a,x),r=Math.min(a+3.65,X);
        const u=Math.min(hi,y+slope*(l-x)),v=Math.min(hi,y+slope*(r-x));
        if(l>=r||Math.max(u,v)<=lo)continue;
        const split=x+(lo-y)/slope;
        for(const z of [-w-.04,w+.04]){
          const face=[[u<lo?split:l,lo,z],[v<lo?split:r,lo,z]];
          if(v>lo)face.push([r,v,z]);
          if(u>lo)face.push([l,u,z]);
          this.face(blocks[(i+row*3)%4],face)
        }
      }
    }
  }
  ramp(x,X,y,Y){
    const [dark,oak]=this.wood,w=this.w,n=Math.ceil((X-x)/9);
    for(const z of [1-w,w-1]){
      this.slab(x,X,y-1.62,Y-1.62,y-.7,Y-.7,.55,dark,oak,z);
      for(let i=1;i<n;i++){
        const a=x+(X-x)*i/n,h=this.s.height(a);
        this.contacts.push([a,z]);
        this.box(a,this.base,z,1.12,h-1.45-this.base,1.12,oak);
        this.beam([a,h-4.8,z],[a+Math.sign(Y-y)*3,h+.62,z],.66,dark)
      }
    }
  }
  masonry(){
    const s=this.s,w=this.w,h=s.top,stone=[0xc5baa3,0x9b9083,0xb6ab97];
    for(const [x,X] of [[s.a,s.left],[s.right,s.b]]){
      this.slab(x,X,this.base,this.base,h-.72,h-.72,w-.1,0x908678,0x736c65)
    }
    for(const x of s.piers){
      const foot=Math.min(this.base,h-3);
      for(const sign of [-1,1])this.contacts.push([x,sign*w,2.3]);
      const ring=(y,d)=>[[x-d,y,-w],[x-d,y,w],[x,y,w+2.3],[x+d,y,w],[x+d,y,-w],[x,y,-w-2.3]];
      const cap=Math.min(h-.72,Math.max(foot+1,s.soffit(x,true)+1));
      this.belt(ring(foot,1.27),ring(cap-.7,1.27),[0x827971,0x968b7d,0xafa598]);
      this.belt(ring(cap-.7,1.42),ring(cap,1.42),[0xaba093]);
      this.face(0xcfc4af,ring(cap,1.42));
      if(cap<h-.72)this.box(x,cap,0,2.46,h-.72-cap,2*w-.06,0x928679)
    }
    for(let j=1;j<s.piers.length;j++){
      const a=s.piers[j-1],b=s.piers[j],n=2*Math.ceil((b-a)/6)+1;
      // Smaller stones at the foot of the arch, with a single keystone at the crown.
      const point=i=>a+(b-a)*(.5-.5*Math.cos(i*Math.PI/n));
      for(let i=0;i<n;i++){
        const x=point(i),X=point(i+1),u=s.soffit(x,true),v=s.soffit(X,true);
        const key=i===(n-1)/2,c=key?0xd6c8ad:stone[i%3];
        this.face(0x645d59,[[x,u,-w],[X,v,-w],[X,v,w],[x,u,w]]);
        for(const z of [-w,w]){
          const l=Math.min(h-.72,u+1.65),r=Math.min(h-.72,v+1.65);
          this.face(c,[[x,u,z],[X,v,z],[X,r,z],[x,l,z]]);
          if(l<h-.72||r<h-.72)this.face(i%2?0x766b61:0x83796e,[[x,l,z],[X,r,z],[X,h-.72,z],[x,h-.72,z]])
        }
      }
    }
  }
  trestles(){
    const s=this.s,w=this.w,h=s.top,[dark,oak,gold]=this.wood;
    for(const x of s.piers){
      this.box(x,h-2.29,0,1.44,.74,2*w+.8,gold);
      for(const z of [1-w,w-1]){
        this.contacts.push([x,z]);
        this.box(x,this.base,z,1.17,h-2.25-this.base,1.17,dark);
        this.box(x,h-3.04,z,1.32,.48,1.32,this.iron);
        for(const d of [-1,1]){
          const X=x+d*Math.min(4,(s.piers[1]-s.left)*.33);
          if(X>s.left&&X<s.right)this.beam([x,h-5,z],[X,h-1.44,z],.77,oak)
        }
      }
    }
    for(const z of [1-w,0,w-1])this.box((s.a+s.b)/2,h-1.6,z,s.b-s.a,.91,1.12,oak)
  }
}

class Bridges3D{
  constructor(V){this.V=V;this.made=new Map();this.plan=null}
  sync(x0,y0,x1,y1){const P0=WorldArt.plan,sc=this.V.scene;if(P0!==this.plan){for(const b of [...this.made.keys()])this.drop(b);this.plan=P0}
    for(const b of P0&&waysOf(P0).bridges||[]){const q=b.pic;let m=this.made.get(b);if(m&&m.q!==q){this.drop(b);m=null}if(!q||q.none||!b.pr)continue;
      const e=b.L/2+b.hw+WORLD_WAYS.bridge.reach*2+8,on=b.mx+e>x0&&b.mx-e<x1&&b.my+e>y0&&b.my-e<y1;
      if(!m&&on){m={q,mesh:this.build(b,q)};this.made.set(b,m);sc.add(m.mesh)}
      if(m)m.mesh.visible=on&&seenAny(b.mx-b.L/2,b.my-b.L/2,b.mx+b.L/2+1,b.my+b.L/2+1)}}
  drop(b){const m=this.made.get(b);if(!m)return;this.V.scene.remove(m.mesh);for(const c of m.mesh.children)dropMesh(c);dropMesh(m.mesh);this.made.delete(b)}
  build(b,q){
    const T=THREE,V=this.V,s=BridgeSpan3D.of(b),p=b.pr,r=p.r,len=(p.hi-p.lo)/r;
    const pos=[],uv=[],idx=[],w=b.hw;
    // Keep wheel tracks, setts and planks registered to the original painted road.
    for(const [a,c] of [[0,s.a],[s.a,s.b],[s.b,s.length]]){
      if(c-a<.001)continue;
      const n=Math.ceil(c-a);
      for(let j=0;j<=n;j++){
        const x=a+(c-a)*j/n,t=clamp(x*len/s.length,.5/r,len-.5/r);
        for(const z of [-w,w]){
          const v=Math.sign(z)*(w-.5/r),u=t+p.lo/r;
          pos.push(x,s.height(x),z);
          uv.push((b.mx+b.ux*u-b.uy*v-q.x)*r/q.cv.width,
            1-((b.my+b.uy*u+b.ux*v-q.y)*r-bridgeH(p,t*r,v*r))/q.cv.height)
        }
        const k=pos.length/3-4;
        if(j)idx.push(k,k+1,k+2,k+2,k+1,k+3)
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const make=(g,params)=>{
      const m=new T.Mesh(g,V.marked(V.veiled(new T.MeshLambertMaterial({...params,side:T.DoubleSide}))));
      m.castShadow=m.receiveShadow=true;return m
    };
    const mesh=make(geo,{map:V.tex(q.cv),alphaTest:.5});
    const structure=new BridgeModel3D(b,s);
    mesh.add(make(structure.geometry(),{vertexColors:true}));
    mesh.userData.contacts=structure.contacts;
    mesh.position.set(b.mx+b.ux*s.start,0,b.my+b.uy*s.start);mesh.rotation.y=-Math.atan2(b.uy,b.ux);
    return mesh
  }
}

/* A moat's plank bridges as models (gfx/defenceart.js MoatArt.bridges; the owner, 2026-12-21, "Fix bridges": its 2D picture stood up
   here as a card on the far bank, nothing over the water, and the men crossed the moat on its water): each deck level at its banks'
   land (the higher), planks across, a stringer under each side, a rail on posts each side, a pile at each corner down into the
   water. on: the decks laid, [x0, y0, x1, y1] map px, a walker on one standing on it (stand3), not down in the water */
class MoatDecks3D{
  static on=[];
  static at(x,y){for(const d of MoatDecks3D.on)if(x>=d[0]&&x<=d[2]&&y>=d[1]&&y<=d[3])return true;return false}
  // (its decks: the bridge pieces but their posts, 3 plan px)
  static decks(A){return A.filter(q=>q.part==='bridge'&&Math.min(q.w,q.h)>3)}
  constructor(V){this.V=V;this.made=new Map()}
  sync(x0,y0,x1,y1){const seen=new Set();
    for(const t of TOWNS){if(t.x<x0-500||t.x>x1+500||t.y<y0-500||t.y>y1+500)continue;
      const r=typeof TownWall!=='undefined'&&TownWall.of(t);if(!r)continue;let A;try{A=TownWall.shown(t,r)}catch(e){continue}
      for(const q of MoatDecks3D.decks(A)){seen.add(q);let m=this.made.get(q);if(!m){m=this.build(q);this.made.set(q,m);this.V.scene.add(m)}m.visible=seenTile(q.tx,q.ty)}}
    let gone=false;for(const q of [...this.made.keys()])if(!seen.has(q)){this.drop(q);gone=true}
    if(gone||MoatDecks3D.on.length!==this.made.size)MoatDecks3D.on=[...this.made.values()].map(m=>m.userData.box)}
  drop(q){const m=this.made.get(q);if(!m)return;this.V.scene.remove(m);dropMesh(m);this.made.delete(q)}
  build(q){
    const W=q.w-1,H=q.h-1,ns=H>=W,L=ns?H:W,w=(ns?W:H)/2,cx=q.x+W/2,cy=q.y+H/2;
    const ends=ns?[[cx,q.y-1],[cx,q.y+H+1]]:[[q.x-1,cy],[q.x+W+1,cy]],h=Math.max(...ends.map(([x,y])=>liftAt(x,y)))+.2;
    const M=new TimberModel3D(Math.floor(q.x+q.y)),[dark,oak,gold]=M.wood,n=Math.ceil(L/2);
    for(let j=0;j<n;j++){const a=L*j/n,b=L*(j+1)/n;M.box((a+b)/2,h-.6,0,b-a-.12,.6,2*w,j%2?oak:gold)}
    for(const z of [-w+.5,w-.5]){M.box(L/2,h-1.6,z,L,1,.8,dark);
      const k=Math.max(1,Math.round(L/5));for(let j=0;j<=k;j++)M.box(L*j/k,h,z,.55,2.4,.55,oak);
      M.beam([0,h+2.2,z],[L,h+2.2,z],.45,gold);
      for(const x of [0,L])M.box(x,h-6,z,.9,5.4,.9,dark)}
    const m=new THREE.Mesh(M.geometry(),this.V.marked(this.V.veiled(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))));
    m.castShadow=m.receiveShadow=true;
    if(ns){m.position.set(cx,0,q.y);m.rotation.y=-Math.PI/2}else m.position.set(q.x,0,cy);
    m.userData.box=[q.x,q.y,q.x+W,q.y+H];return m}
}
