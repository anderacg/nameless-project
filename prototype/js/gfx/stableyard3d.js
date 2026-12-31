'use strict';

// A stable on its own 80 px plot (the owner, 2026-12-25: "Make stable size more bigger and have realistic portions and props used in
// stables"; 2026-12-29: "Stables field or tracks is too small right?"), the street at +y, in plot px as Shop3D: seven open stalls
// along the back, each as deep and wide as a horse needs, the muck's bay and the hay barn beside them; the forecourt before the
// stalls, where a horse is led; then the riding field in its rails, its worn track five horses long and three wide, its gate open
// on the lane that runs up the side from the street to the barn's doors. A man is 8.5 px tall, a horse 11 long and 9 high. The
// march's ground is laid in cells of 4 px and a way under three of them is shut (march.js MARCH_MOVE): the lane, the forecourt
// and the gate keep three clear. The engine's own of it, for the 2D view: engine/buildmodels.js stableYard.
class StableYard3D extends Stable3D{
  // (tiles a side: engine/buildmodels.js PX.MODEL_SIZES.clusters.stable)
  static size=5;
  // (stand, via: px from a stall's back a mount stands at, and from its front the ground it is led round from; gate: its way in
  // along the lane's rail; hay, water: where the rack stands along the far rail and the trough along the street's, each in a
  // corner the track leaves free)
  static track={cx:-8,x:27.5,y:18,centre:17.5,walk:17.4,rest:3.4,steps:100};
  static stalls={x:-37,n:7,wide:20/3,back:-37,front:-23,stand:10.4,via:8.5};
  static pen={x0:-38.5,x1:22.5,y0:-3.5,y1:38.5,gate:[3,17],hay:-32.4,water:-32.4};
  static barn={x0:20,x1:37,y0:-37.6,y1:-21};
  // (the field's ground in the desert, raked sand and its trodden track: no grass there. Elsewhere a pen's own: structures.js PEN)
  static sand={a:[[214,190,140],[202,176,126]],b:[[168,136,92],[150,120,80]]};
  // (the plot's yard of its own, on a lot this big)
  static fits(l){return l.n===this.size}
  static middle(i){const S=this.stalls;return S.x+S.wide*(i+.5)}
  // (plot px (x, y) of lot l on the map)
  static spot(l,x,y){
    const a=(l.yaw||0)*Math.PI/4,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    return {x:(l.x+l.n/2)*TILE+c*x-s*y,y:(l.y+l.n/2)*TILE+s*x+c*y,nx:-s,ny:c}
  }
  // Guests' mounts: a stall each, the nearest the lane first, looking out; via: the ground before it, where it is led round from.
  static pens(l){
    const list=[],S=this.stalls;
    for(let i=S.n-1;i>0;i--){
      const x=this.middle(i),{x:u,y:v}=this.spot(l,x,S.front+S.via);
      const q=this.spot(l,x,S.back+S.stand);
      list.push({...q,nx:-q.nx,ny:-q.ny,via:{x:u,y:v}})
    }
    return list
  }
  // The barn's doors, where men come in: at the lane's end.
  static door(l){const B=this.barn;return this.spot(l,(B.x0+B.x1)/2,B.y1)}
  point(x,y,z){return [2*x,2*y,2*z]}
  paint(f,u,v){
    if(f.mat!=='pasture')return super.paint(f,u,v);
    const T=StableYard3D.track,{x0,x1,y0,y1,gate,hay,water}=StableYard3D.pen,x=x0+u/2,y=y0+v/2;
    const turf=hs(Math.floor(u/4),Math.floor(v/4),this.seed),grain=hs(u,v,this.seed);
    const d=Math.abs(Math.hypot((x-T.cx)/T.x,(y-T.centre)/T.y)-1);
    // (the track, the way in at the gate, the ground at the hay and at the water)
    const worn=d<.055+.05*turf+.035*grain||x>x1-7-3*turf&&y>gate[0]+1&&y<gate[1]-1||y<y0+4+1.6*turf&&Math.abs(x-hay)<6+3*grain||y>y1-6.5+turf&&Math.abs(x-water)<7;
    const col=(worn?this.pen.b:this.pen.a)[turf+grain*.38>.67?1:0];
    return [...col.map(c=>c*(.88+.24*grain)),255]
  }
  lay(l){
    const h=[10.4,11,11.6][this.tier];
    Object.assign(this.colors,{water:0x528d9a,hay:0xc69240,muck:0x5b4229,hide:0x7d4526,pad:0x4d2c1f});
    const clim=WM?climAt((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE):'grass';
    this.pen=clim==='desert'?StableYard3D.sand:PEN[clim];
    this.range(h);
    this.barn([13.5,14.5,15.5][this.tier]);
    this.court();
    this.paddock();
    this.lane()
  }
  *buildSteps(V,l){
    this.lay(l);
    const Y=StableYard3D,S=Y.stalls,B=Y.barn,o=yield* this.finish(V,l,[B.x0+1.9,B.y1+1.5,11.4]);
    o.paddock={c:this.c,s:this.s,phase:hs(4,8,this.seed),coat:Stable3D.coats[(this.seed>>>0)%5],
      track:Y.track,stall:{at:Y.spot(l,Y.middle(0),S.back+S.stand),coat:Stable3D.coats[(this.seed>>>0)%5+2]||'horse'}};
    return o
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
  range(h){
    const {x:left,n,wide,back,front}=StableYard3D.stalls,right=left+n*wide,fort=this.tier===2;
    const wall=fort?'stone':this.tier?'plaster':'oak',post=fort?'stone':'beam';
    this.box(left-.6,right+.6,back-.4,front+.6,-.5,.35,'stone');
    this.box(left,right,back,back+.8,.35,h,wall);
    this.box(left+.5,right-.5,back+.8,back+.95,.35,h,'dark');
    for(const x of [left,right-.8]){
      this.box(x,x+.8,back,front,.35,h,wall);
      this.face([[x+.4,back,h],[x+.4,front,h],[x+.4,(back+front)/2,h+6.6]],wall)
    }
    for(let i=0;i<=n;i++){
      const x=left+i*wide,w=fort?.85:.6;
      this.box(x-w,x+w,front-.7,front+.5,.2,h,post);
      this.box(x-w-.25,x+w+.25,front-.95,front+.75,.2,1.7,'base');
      if(i&&i<n){
        this.box(x-.3,x+.3,back+.8,front-.6,.35,5.2,'oak');
        this.beam([x,back+1,8],[x,front-.7,5.3],.5,'cut')
      }
      if(!fort)for(const s of [-1,1])if(i+s>=0&&i+s<=n)this.beam([x,front,h-2.8],[x+s*2,front,h-.7],.55,'cut')
    }
    this.box(left-.5,right+.5,front-.6,front+.4,h-1,h,'beam');
    for(let i=0;i<n;i++){
      const x=StableYard3D.middle(i),w=wide/2-.7;
      this.box(x-w,x+w,back+1,front-.8,.35,.95,'straw');
      // The rack for the hay on the back wall, the manger under it.
      this.box(x-w+.3,x+w-.3,back+1,back+2.7,2.7,4,'oak');
      this.box(x-w+.6,x+w-.6,back+1.3,back+2.4,4,4.15,'hay');
      this.solid([[x-w+.5,5.6],[x+w-.5,5.6],[x+w-.5,7.9],[x-w+.5,7.9]],back+.9,back+1.9,'hay');
      for(let j=-2;j<=2;j++)this.beam([x+j*1.05,back+1.6,5.3],[x+j*1.05,back+2.6,8.3],.3,'cut');
      // The first is shut on the stable's own horse; the rest stand open, the half door hung back along its post.
      if(!i){
        this.box(x-w,x+w,front-.35,front+.05,.7,4.6,'oak');
        this.beam([x-w+.3,front+.15,1],[x+w-.3,front+.15,4.2],.4,'cut');
        for(const z of [.8,4.1])this.box(x-w,x+w,front+.05,front+.3,z,z+.45,'beam');
        this.box(x+w-1.2,x+w,front+.2,front+.45,3,3.4,'iron')
      }else{
        const u=x-w+.1;
        this.box(u,u+.4,front+.5,front+4.4,.7,4.6,'oak');
        for(const z of [.9,4])this.box(u+.4,u+.6,front+.5,front+4.4,z,z+.45,'beam')
      }
      if(i%2)this.box(x+w-.2,x+w+1.5,front+.5,front+.75,5.4,5.7,'iron')
    }
    this.gable({x0:left,x1:right,y0:back,y1:front},h,6.6,false,1.3);
    if(this.tier)this.dormer((left+right)/2,h,front);
    if(fort)for(let i=0;i<n;i++){
      // An arch of stone over each stall's mouth.
      const x=StableYard3D.middle(i),r=wide/2-.75,at=(j,k)=>[x+k*Math.cos(Math.PI*j/6),h-4.2+k*.95*Math.sin(Math.PI*j/6)];
      for(let j=0;j<6;j++)this.solid([at(j,r),at(j+1,r),at(j+1,r+.75),at(j,r+.75)],front-.5,front+.7,'stone','base')
    }
    // Head collars and a rope hung by the stalls, pails before them.
    for(const [x,full] of [[left+2*wide,1],[left+4*wide,0]])this.pail(x+.3,front+1.6,full)
  }
  // A loft's hay door in the long roof, the hay in it.
  dormer(x,h,front){
    const y=front+.4;
    this.solid([[x-3.2,h-.6],[x+3.2,h-.6],[x+3.2,h+3],[x,h+5.6],[x-3.2,h+3]],y-6,y,'plaster');
    this.box(x-2,x+2,y,y+.15,h-.2,h+3.2,'dark');
    this.box(x-1.7,x+1.7,y+.1,y+.7,h-.2,h+1.3,'hay');
    for(const s of [-1,1]){
      this.face([[x,y+.9,h+6.1],[x+s*4,y+.9,h+2.8],[x+s*4,y-5.4,h+2.8],[x,y-7,h+6.1]],'roof');
      this.beam([x,y+.9,h+6],[x+s*4,y+.9,h+2.7],.6,'cut');
      this.box(x+s*2.2-.25,x+s*2.2+.25,y,y+.35,h-.4,h+3.3,'beam')
    }
  }
  // The hay barn: its great doors stand open on the hay, a hatch and a hoist over them.
  barn(h){
    const B=StableYard3D.barn,{x0,x1,y0,y1}=B,mid=(x0+x1)/2,rise=9.4,fort=this.tier===2,wall=fort?'stone':this.tier?'plaster':'oak',half=4.7,high=10.2;
    this.box(x0-.5,x1+.5,y0-.5,y1+.3,-.5,1,'stone');
    this.box(x0,x1,y0,y0+.8,1,h,wall);
    for(const x of [x0,x1-.8])this.box(x,x+.8,y0,y1,1,h,wall);
    for(const [a,b] of [[x0,mid-half],[mid+half,x1]])this.box(a,b,y1-.8,y1,1,h,wall);
    this.box(mid-half,mid+half,y1-.8,y1,high,h,wall);
    for(const y of [y0,y1])this.solid([[x0,h],[x1,h],[mid,h+rise]],Math.min(y,y===y0?y+.6:y-.6),Math.max(y,y===y0?y+.6:y-.6),this.tier?'plaster':'oak');
    this.box(x0+.8,x1-.8,y1-6.2,y1-6,.6,high+1,'dark');
    this.box(mid-half,mid+half,y1-6,y1,.4,1.05,'dirt');
    for(const [x,z,w] of [[-2.9,1,2],[.9,1,1.9],[3.6,1,1],[-1.2,3.7,2],[2.6,3.7,1.6],[-3.4,3.7,.9],[.6,6.4,1.8]])this.bale(mid+x,y1-4.3,z,w,1.5,2.6);
    // Its frame: posts, a rail at the eaves, braces.
    for(const x of [x0,mid-half-.4,mid+half+.4,x1])for(const y of x===x0||x===x1?[y0,(y0+y1)/2,y1]:[y1])this.box(x-.55,x+.55,y-.55,y+.45,.9,h,fort?'base':'beam');
    for(const y of [y0,y1])this.box(x0-.3,x1+.3,y-.5,y+.45,h-.6,h+.3,'beam');
    this.box(mid-half-.8,mid+half+.8,y1-.2,y1+.55,high,high+1,'cut');
    for(const s of [-1,1]){
      const a=mid+s*(half+.3),b=a+s*3.6,x=Math.min(a,b),z=y1+.55;
      // The doors folded back on the front.
      this.box(x,x+3.6,z,z+.4,1,high-.2,'oak');
      this.beam([a,z+.55,1.4],[b,z+.55,high-.8],.5,'cut');
      for(const k of [1.2,high-1.1])this.box(x,x+3.6,z+.4,z+.7,k,k+.6,'beam');
      for(const k of [2.6,high-2.4])this.box(Math.min(a,a+s*2.4),Math.max(a,a+s*2.4),z+.45,z+.8,k,k+.35,'iron');
      this.beam([mid+s*(half+3.4),y1+.05,h+.2],[mid+s*2.4,y1+.05,h+5.8],.55,'cut')
    }
    // The hatch to the loft and the hoist's beam, a bale on its rope.
    this.box(mid-2.1,mid+2.1,y1,y1+.15,h+.7,h+4.6,'dark');
    this.box(mid-1.9,mid+1.9,y1+.1,y1+.6,h+.7,h+1.9,'hay');
    for(const s of [-1,1])this.box(mid+s*2.3-.25,mid+s*2.3+.25,y1,y1+.45,h+.5,h+4.8,'beam');
    this.box(mid-2.7,mid+2.7,y1,y1+.6,h+.2,h+.7,'beam');
    this.box(mid-.4,mid+.4,y1-1,y1+3.6,h+5.6,h+6.4,'beam');
    this.box(mid-.12,mid+.12,y1+2.9,y1+3.14,h-.2,h+5.7,'straw');
    this.tub(mid,y1+3,.55,h-.9,h-.1,'iron');
    for(const y of [y0+5,y1-5])for(const s of [-1,1])this.side(s>0?x1:x0,y,h-5,s);
    this.gable(B,h,rise,true,1.6);
    if(this.tier===2)this.cote(mid,(y0+y1)/2,h+rise)
  }
  // A slatted air slit in a side wall.
  side(x,y,z,s){
    this.box(x-(s<0?.15:0),x+(s>0?.15:0),y-1.3,y+1.3,z,z+3,'dark');
    for(let i=-1;i<=1;i++)this.box(x-(s<0?.4:0),x+(s>0?.4:0),y+i*.9-.18,y+i*.9+.18,z-.2,z+3.2,'cut')
  }
  // A dovecote on a great stable's ridge.
  cote(x,y,z){
    this.box(x-1.7,x+1.7,y-1.7,y+1.7,z-1.4,z+2.6,'oak');
    for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]])this.box(x+a*1.75-(a?.1:.6),x+a*1.75+(a?.1:.6),y+b*1.75-(b?.1:.6),y+b*1.75+(b?.1:.6),z+.6,z+1.8,'dark');
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*2.4,y+b*2.4,z+2.5]);
    for(let i=0;i<4;i++)this.face([ring[i],ring[(i+1)%4],[x,y,z+5.6]],'roof');
    this.box(x-.15,x+.15,y-.15,y+.15,z+5.2,z+7.4,'brass')
  }
  bale(x,y,z,w,d,h){
    this.box(x-w,x+w,y-d,y+d,z,z+h,'hay');
    for(const s of [-.5,.5])this.box(x+s*w-.12,x+s*w+.12,y-d-.06,y+d+.06,z,z+h+.08,'straw')
  }
  pail(x,y,full){this.tub(x,y,.75,0,1.9,'cut',full?'water':'dark',.95)}
  // Posts and three rails from (x0, y0) to (x1, y1), along one axis.
  rails(x0,y0,x1,y1){
    const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/6.5)),r=.26;
    for(let i=0;i<=n;i++){
      const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;
      this.box(x-.45,x+.45,y-.45,y+.45,0,5.5+.4*hs(i,7,this.seed),'beam')
    }
    for(const z of [1.1,2.9,4.6])this.box(Math.min(x0,x1)-(x0===x1?r:0),Math.max(x0,x1)+(x0===x1?r:0),Math.min(y0,y1)-(y0===y1?r:0),Math.max(y0,y1)+(y0===y1?r:0),z,z+.55,'oak')
  }
  // The forecourt: the hay cart at its far end, the muck heap in its bay between the stalls and the barn, boarded at the back.
  court(){
    const S=StableYard3D.stalls,B=StableYard3D.barn,a=S.x+S.n*S.wide,mid=(a+B.x0)/2;
    this.cart(S.x+2.5,S.front+8);
    this.box(a,B.x0,S.back,S.back+.5,0,5.6,'oak');
    for(const z of [1.2,4.4])this.box(a,B.x0,S.back+.5,S.back+.8,z,z+.5,'beam');
    this.heap(mid,S.back+6.2,3.4,3,'muck');
    this.fork(mid-2.6,S.back+10.6)
  }
  paddock(){
    const {x0,x1,y0,y1,gate:[g0,g1],hay,water}=StableYard3D.pen,leaf=(g1-g0)/2-.6;
    this.face([[x0,y0,.12],[x1,y0,.12],[x1,y1,.12],[x0,y1,.12]],'pasture');
    this.rails(x0,y0,x1,y0);this.rails(x0,y1,x1,y1);this.rails(x0,y0,x0,y1);
    this.rails(x1,y0,x1,g0);this.rails(x1,g1,x1,y1);
    // The gate on the lane stands open: a leaf hung back along the rails from each of its posts.
    for(const [y,s] of [[g0,-1],[g1,1]]){
      const a=y+s*.45,b=y+s*leaf,lo=Math.min(a,b),hi=Math.max(a,b);
      this.box(x1-.55,x1+.55,y-.55,y+.55,0,6.7,'beam');
      this.box(x1-.75,x1+.75,y-.75,y+.75,6.7,7.2,'cut');
      for(const z of [.8,2.4,4.2])this.box(x1+.6,x1+1,lo,hi,z,z+.5,'cut');
      this.beam([x1+1.1,a+s*.4,1],[x1+1.1,b-s*.4,4.4],.4,'cut');
      for(const e of [a+s*.25,b-s*.25])this.box(x1+.55,x1+1.05,e-.25,e+.25,.7,4.8,'cut');
      this.box(x1+.5,x1+1.1,y+s*.8-.3,y+s*.8+.3,3.3,3.7,'iron')
    }
    // The trough by the street, a hay rack on crossed legs against the far rail, each in a corner clear of the track; two low
    // poles to ride over in the middle.
    this.trough(water,y1-2.9,5.2,1.5);
    this.rack(hay,y0+3.2,4);
    for(const s of [-1,1])this.poles(StableYard3D.track.cx+s*10,StableYard3D.track.centre,3.6)
  }
  // A pole on two crossed stands, across the long way of the field.
  poles(x,y,w){
    for(const s of [-1,1])for(const t of [-1,1])this.beam([x-t*1.2,y+s*w,0],[x+t*1.2,y+s*w,2.7],.4,'beam');
    this.beam([x,y-w-.9,1.55],[x,y+w+.9,1.55],.5,'cut')
  }
  trough(x,y,w,d){
    this.box(x-w,x+w,y-d,y+d,.8,2.5,'oak');
    this.box(x-w+.4,x+w-.4,y-d+.4,y+d-.4,2.5,2.6,'water');
    for(const s of [-1,1]){
      this.box(x-w,x+w,y+s*d-.25,y+s*d+.25,2.3,3.1,'cut');
      this.box(x+s*w-.25,x+s*w+.25,y-d,y+d,2.3,3.1,'cut');
      this.box(x+s*(w-1)-.4,x+s*(w-1)+.4,y-d-.4,y+d+.4,0,1.9,'beam')
    }
  }
  rack(x,y,w){
    for(const s of [-1,1]){
      for(const t of [-1,1])this.beam([x+s*w,y-t*1.5,0],[x+s*w,y+t*1.7,6.4],.55,'beam');
      this.box(x-w,x+w,y+s*1.6-.25,y+s*1.6+.25,5.9,6.4,'cut');
      for(let i=-3;i<=3;i++)this.beam([x+i*w/3.5,y+s*.3,2.9],[x+i*w/3.5,y+s*1.6,6],.28,'cut')
    }
    this.box(x-w,x+w,y-.4,y+.4,2.6,3.1,'cut');
    const end=[[-.5,3.1],[.5,3.1],[1.5,6.2],[.5,7.1],[-.7,6.9],[-1.5,6.2]].map(([b,z])=>[y+b,z]);
    for(let i=0;i<6;i++){const [a,b]=[end[i],end[(i+1)%6]];this.face([[x-w+.4,...a],[x+w-.4,...a],[x+w-.4,...b],[x-w+.4,...b]],'hay')}
    for(const s of [-1,1])this.face(end.map(p=>[x+s*(w-.4),...p]),'hay')
  }
  // Along the lane, the way up to the barn's doors left free: its things keep to its outer edge, a rain butt at the barn's corner,
  // hay, the saddles on their rail and the farrier's corner; the stable's sign on its post in the field's corner by the street,
  // its board clear of the lane.
  lane(){
    const {x1,y1}=StableYard3D.pen,B=StableYard3D.barn,x=38;
    this.tub(x+.4,B.y1+1.6,1.25,0,3.6,'oak','water',1.1);
    for(const [y,z] of [[-9.6,0],[-6.4,0],[-8,2.6]])this.bale(x,y,z,1.9,1.45,2.6);
    this.saddles(x+.2,1.4,7.4);
    this.farrier(x,18);
    this.box(x1-1.7,x1-.9,y1-4.5,y1-3.7,0,13,'beam');
    this.box(x1-2.1,x1-.5,y1-4.9,y1-3.3,0,1.4,'base');
    this.sign(13.2,x1-1.3,y1-4.7)
  }
  saddles(x,y0,y1){
    for(const y of [y0,y1])for(const s of [-1,1])this.beam([x+s*1.3,y,0],[x,y,4.7],.5,'beam');
    this.box(x-.35,x+.35,y0-.7,y1+.7,4.4,5.1,'cut');
    for(const y of [y0+1.5,y1-1.5]){
      // Flaps down both sides, the seat between pommel and cantle, a stirrup.
      for(const s of [-1,1]){
        this.face([[x,y-1.5,5.6],[x,y+1.5,5.6],[x+s*1.3,y+1.3,3],[x+s*1.3,y-1.3,3]],'hide');
        this.face([[x+s*.15,y-1.9,5.3],[x+s*.15,y+1.9,5.3],[x+s*1.15,y+1.8,3.7],[x+s*1.15,y-1.8,3.7]],'pad');
        this.box(x+s*1.45-.12,x+s*1.45+.12,y-.35,y+.35,1.8,2.7,'iron')
      }
      this.box(x-.75,x+.75,y-1.3,y+1.3,5.2,5.8,'hide');
      this.box(x-.7,x+.7,y+1,y+1.5,5.4,7,'pad');
      this.box(x-.4,x+.4,y-1.5,y-1.1,5.4,6.7,'pad')
    }
  }
  // (the anvil on its block, its horn up the lane; the quenching tub and cast shoes by it)
  farrier(x,y){
    this.tub(x,y,1.5,0,2.8,'beam','cut',1.35);
    this.box(x-.5,x+.5,y-.8,y+.8,2.8,3.5,'iron');
    this.box(x-.7,x+.7,y-1.5,y+1.7,3.5,4.4,'iron');
    this.beam([x,y-1.4,4.1],[x,y-2.6,3.9],.55,'iron');
    this.beam([x-.2,y+.7,4.55],[x+.3,y-.9,4.55],.3,'cut');
    this.box(x-.7,x+.2,y+.4,y+1.2,4.4,5,'blade');
    this.tub(x,y+4.4,1.2,0,2.3,'cut','water');
    for(const [dx,dy] of [[-.5,-3.9],[.6,-4.6]])for(let i=0;i<5;i++){
      const at=i=>[x+dx+.65*Math.cos(i*.785-.4),y+dy+.7*Math.sin(i*.785-.4),.2];
      this.beam(at(i),at(i+1),.3,'iron')
    }
  }
  // A two wheeled cart, its shafts on the ground, hay in it.
  cart(x,y){
    const r=2.9;
    this.box(x-1.7,x+1.7,y-4.4,y+4,2.9,3.3,'oak');
    for(const s of [-1,1]){
      this.beam([x+s*1.7,y-4.4,3.2],[x+s*1.9,y+4,3.2],.45,'beam');
      this.beam([x+s*1.9,y-4.4,5.6],[x+s*2,y+4,5.6],.4,'cut');
      for(const d of [-4,-1.4,1.2,3.7])this.beam([x+s*1.7,y+d,3.1],[x+s*1.95,y+d,5.7],.35,'cut');
      this.beam([x+s*1.5,y+3.8,3],[x+s*1.3,y+9.6,.4],.45,'beam');
      const at=(i,k)=>[x+s*2.45,y-.3+k*Math.cos(i*Math.PI/5),r+k*Math.sin(i*Math.PI/5)];
      for(let i=0;i<10;i++)this.beam(at(i,r-.3),at(i+1,r-.3),.55,'beam');
      for(let i=0;i<5;i++)this.beam(at(i,r-.4),at(i+5,r-.4),.3,'cut');
      this.box(x+s*2.45-.35,x+s*2.45+.35,y-.75,y+.15,r-.45,r+.45,'iron')
    }
    this.beam([x-2.5,y-.3,r],[x+2.5,y-.3,r],.5,'beam');
    const ring=(k,z)=>[[-1.6,-4.1],[1.6,-4.1],[1.6,3.7],[-1.6,3.7]].map(([a,b])=>[x+a*k,y+b*k,z]),a=ring(1,3.3),b=ring(1.08,5.7),c=ring(.6,7.4);
    for(const [p,q] of [[a,b],[b,c]])for(let i=0;i<4;i++)this.face([p[i],p[(i+1)%4],q[(i+1)%4],q[i]],'hay');
    this.face(c,'hay')
  }
  fork(x,y){
    this.beam([x,y,1.4],[x+1.2,y-.4,9],.35,'cut');
    this.beam([x-.8,y,1.5],[x+.8,y,1.5],.3,'iron');
    for(const d of [-.75,0,.75])this.beam([x+d,y,1.5],[x+d-.25,y+.1,0],.22,'iron')
  }
}
