'use strict';

// Bow and pier point along +X. A hull's origin is at its waterline, a pier's at the shore.
class HarborModel3D extends TimberModel3D{
  static pileRows=new Map();
  // A mooring rope: one unit long and across, round (2026-12-25: it was a square rod).
  cord(color,sides=6){
    const ring=x=>Array.from({length:sides},(_,i)=>{const t=Math.PI*2*i/sides;return [x,Math.cos(t)/2,Math.sin(t)/2]});
    this.belt(ring(0),ring(1),[color])
  }
  static piles(len){
    if(this.pileRows.has(len))return this.pileRows.get(len);
    const bays=Math.ceil((len-2)/7),posts=[];
    for(const z of [-3.15,3.15])for(let i=0;i<=bays;i++)posts.push([1+i*(len-2)/bays,z]);
    this.pileRows.set(len,posts);return posts
  }
  pier(len){
    const [dark,oak,gold,light]=this.wood;
    for(let i=0;i<len;i+=2)this.box(i+1,-.64,0,1.94,.64,7.2,hs(i,len,22)<.22?oak:i%6?gold:light);
    for(const z of [-3.15,3.15])this.box(len/2,-1.44,z,len,.8,.85,dark);
    for(const [x,z] of HarborModel3D.piles(len)){
      const top=x===len-1?2.25:.62;
      this.lathe(x,-6,z,[[0,.54],[6+top,.66]],[dark,oak,gold,oak],6);
      this.lathe(x,top,z,[[0,.68],[.2,.62]],[light],6);
      if(x>1){
        this.lathe(x,.86,z,[[0,.7],[.7,.7]],[this.iron],6);
        this.beam([x,-3.8,z],[x-3.6,-1.15,z],.55,oak)
      }
    }
    for(let i=0;i<3;i++)this.box(len-5,-2.8+i*.95,3.84,2,.26,.47,gold);
    for(const x of [len-6,len-4])this.box(x,-3.25,3.84,.35,3.6,.44,oak)
  }
  // A harbour's quay: a mole of dressed stone under coping slabs, bollards along its edges, cargo and a crane at its head.
  quay(len,look){
    const D=OUTPOST_ART.dress,S={...D.plain,...D[look]},A=S.stone,half=HARBOUR.half;
    this.box(len/2,-6,0,len-.5,5.3,2*half-.5,S.mortar);
    for(let j=0;j<4;j++){
      const y=-6+j*1.33,n=Math.ceil(len/4.2),w=len/n,shift=(j%2)*.5;
      const tone=i=>j?A[(i+2*j)%5]:0x55605a;
      for(const side of [-1,1])for(let i=0;i<n+(shift?1:0);i++){
        const a=Math.max(0,i-shift),b=Math.min(n,i+1-shift);
        this.box((a+b)/2*w,y,side*(half-.14),(b-a)*w-.1,1.25,.3,tone(i+side+1))
      }
      for(let i=0;i<3;i++)this.box(len-.14,y,(i-1)*2*half/3,.3,1.25,2*half/3-.1,tone(i))
    }
    for(let i=0;i<len;i+=3.5){
      const w=Math.min(3.5,len-i);
      this.box(i+w/2,-.68,0,w-.08,.68,2*half+.5,i%7?S.cap:A[2])
    }
    for(const z of [.9-half,half-.9])for(let x=3;x<len-1;x+=6.5){
      this.lathe(x,0,z,[[0,.62],[1.1,.48],[1.25,.8],[1.75,.7]],[this.iron,0x5a5458],6)
    }
    this.cargo(6.4,1.4);
    this.crane(len-6,0)
  }
  // Barrels, crates and a sack waiting on the quay.
  cargo(x,z){
    const [dark,oak,gold,light]=this.wood;
    for(const [dx,dz] of [[0,0],[1.9,.9]]){
      this.lathe(x+dx,0,z+dz,[[0,.74],[.95,.92],[1.9,.74]],[oak,gold,dark,gold],8);
      for(const y of [.35,1.4])this.lathe(x+dx,y,z+dz,[[0,.9],[.16,.9]],[this.iron],8)
    }
    this.box(x-.4,0,z-3.2,2.1,1.7,2.1,gold);
    this.box(x-.4,1.7,z-3.2,2.2,.16,2.2,dark);
    this.box(x+1.7,0,z-2.6,1.5,1.2,1.5,light);
    this.lathe(x+3.9,0,z-.6,[[0,.85],[.8,1],[1.5,.5],[1.75,.2]],[0xb9a987,0xa39373,0xcbbb99],6)
  }
  // A harbour crane: a braced king post on a cross foot, its jib out past the quay's head, a crate on its rope, a capstan behind.
  crane(x,z){
    const [dark,oak,gold]=this.wood,rope=0xcdb67a,tip=[x+6.4,12.3,z];
    this.box(x,0,z,4.4,.5,.85,dark);
    this.box(x,0,z,.85,.5,4.4,dark);
    this.lathe(x,.5,z,[[0,.62],[9.2,.5]],[oak,dark,gold,oak],6);
    for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]])this.beam([x+dx,.5,z+dz],[x,4.6,z],.42,dark);
    this.beam([x-2.6,8.2,z],tip,.62,oak);
    this.beam([x,5.4,z],[x+3.4,10.8,z],.45,dark);
    this.lathe(x,9.7,z,[[0,.75],[.5,.75]],[this.iron],6);
    this.beam(tip,[tip[0],5.3,z],.16,rope);
    this.box(tip[0],3.6,z,1.7,1.5,1.7,gold);
    this.box(tip[0],5.1,z,1.86,.2,.3,dark);
    this.box(tip[0],5.1,z,.3,.2,1.86,dark);
    this.beam([x-2.6,8.2,z],[x-2.3,1.7,z],.16,rope);
    this.lathe(x-2.3,.5,z,[[0,.9],[1.1,.9],[1.3,.6]],[gold,oak,dark],8);
    this.beam([x-3.8,1.25,z],[x-.8,1.25,z],.22,oak);
    this.beam([x-2.3,1.25,z-1.5],[x-2.3,1.25,z+1.5],.22,oak)
  }
  hull(big,moored){
    const [dark,oak,gold,light]=this.wood;
    const L=big?13:6.6,W=big?4.7:2.15,H=big?4.5:2;
    const side=[[-.94,.47,.28],[-.68,.89,.09],[-.26,1,0],[.3,.97,0],[.72,.7,.13],[1,.07,.4]];
    const outline=side.concat(side.slice().reverse().map(([x,z,h])=>[x,-z,h]));
    const ring=(w,h)=>outline.map(([x,z,r])=>[x*L*(.85+.15*w),H*(h+r),z*W*w]);
    const rows=[ring(.55,-.72),ring(.85,.12),ring(.96,.49),ring(1,.84),ring(1,1),ring(.84,1),ring(.81,.54)];
    const colors=[dark,oak,gold,this.v===1?0x883e32:dark,light,dark];
    rows.slice(1).forEach((b,i)=>this.belt(rows[i],b,[colors[i]]));
    this.face(oak,rows.at(-1));
    for(const s of [-1,1])this.beam([s*L*.89,H*.92,0],[s*L,H*1.64,0],big?.79:.45,gold);
    if(big){
      for(const [x,y,w,d] of [[-9.2,6.35,6.6,7],[9,5.25,4.6,5.3]]){
        this.box(x,3.2,0,w-.7,y-3.2,d-.8,dark);
        this.box(x,y,0,w,.6,d,light);
        for(const s of [-1,1]){
          this.box(x,y+.55,s*d*.44,w,1.15,.59,oak);
          this.box(x,y+1.68,s*d*.44,w+.18,.32,.7,gold);
          for(const k of [-1,1])this.box(x+k*w*.36,y-2.3,s*d*.44,.49,4.6,.55,dark)
        }
      }
      for(let i=-2;i<=2;i++)for(const s of [-1,1]){
        const z=s*(4.69-.12*i*i);
        this.box(i*2.24,1.28,z,.48,3.25,.38,dark);
        this.box(i*2.24,3.93,z,.57,.4,.46,light)
      }
      this.box(3.6,2.65,-1.5,3.2,2.3,2.7,0xbb955a);
      for(const x of [2.6,4.6])this.box(x,2.62,-1.5,.29,2.42,2.8,dark);
      for(const x of [-3.95,-2.02]){
        this.lathe(x,2.46,.65,[[0,.74],[1.18,.92],[2.1,.75]],[oak,gold,dark],8);
        for(const y of [2.86,4.04])this.lathe(x,y,.65,[[0,.91],[.21,.91]],[this.iron],8)
      }
      this.crew(-9,6.87);this.crew(4.3,2.68)
    }else{
      for(const x of [-3,0,3])this.box(x,1.48,0,1.07,.33,3.57,light);
      if(moored){
        this.beam([-4,2,-1.16],[4.6,2.34,-.95],.29,light);
        this.lathe(-3.48,1.8,.21,[[0,1.21],[.86,.94],[1.16,.51]],[0xb6976b,0x8c6b4f],7)
      }else{
        this.crew(-.9,1.62);
        for(const s of [-1,1]){
          this.beam([.44,2.77,s*.56],[-2,.25,s*4.16],.29,light);
          this.beam([-1.72,.53,s*3.8],[-2.59,.09,s*4.75],.53,gold)
        }
      }
    }
  }
  crew(x,y){
    const skin=0xd69f73;
    this.box(x,y,0,1.73,2.22,2.04,[0x40576d,0x965343,0x71826c][this.v]);
    this.box(x+.12,y+2.2,0,1.68,1.48,1.55,skin);
    this.box(x-.08,y+3.41,0,1.85,.72,1.86,0x452e28);
    this.box(x+.84,y+2.56,0,.4,.6,.54,skin);
    for(const side of [-1,1]){
      this.box(x+.86,y+2.98,side*.51,.16,.24,.26,0x372522);
      this.beam([x,y+1.78,side],[x+.92,y+.85,side*1.09],.53,0x653c2d)
    }
  }
  rig(big,moored,cloth){
    const [dark,oak,gold]=this.wood;
    if(!big){
      this.box(2.1,1.3,0,.4,7,.4,oak);
      this.box(2.1,6.72,0,.8,.89,4.6,0xe9d9b3);
      for(const s of [-1,1])this.box(2.1,6.65,s*1.4,.9,1.02,.4,dark);
      return
    }
    this.box(0,2.4,0,.72,21,.72,oak);
    const rake=moored?0:.46;
    if(moored)this.box(0,19.5,0,.78,.65,14.8,gold);
    else this.beam([-7.4*rake,19.8,-7.4],[7.4*rake,19.8,7.4],.72,gold);
    this.face(cloth,[[0,23.4,0],[-5.8,22.2,.7],[0,21.4,0]]);
    if(this.v===2)this.lathe(0,20.36,0,[[0,.91],[1.49,1.73]],[oak,gold,dark],8);
    for(const x of [-11,11])this.beam([0,20,0],[x,x<0?8:7,0],.18,dark);
    for(const s of [-1,1])this.beam([s*6.9*rake,19.8,s*6.9],[3.5,4.2,s*4.1],.17,dark);
    if(moored){
      this.box(.25,18.1,0,1.48,1.55,13.4,0xeedeb7);
      for(let i=-2;i<=2;i++)this.box(.25,18,i*2.64,1.63,1.76,.38,dark);
      return
    }
    const panel=(i,j)=>{
      const t=j/4,u=i/7*2-1,z=u*(6.66-.6*t);
      return [.14+z*rake+t*1.9+Math.sin(Math.PI*t)*(2.56-.65*u*u),19.54-10.4*t+.68*u*u*t,z]
    };
    for(let j=0;j<4;j++)for(let i=0;i<7;i++){
      const dyed=this.v===1?j===0||j===3:this.v===2?i%2:i===1||i===5;
      this.face(dyed?cloth:0xf2e4c3,[panel(i,j),panel(i+1,j),panel(i+1,j+1),panel(i,j+1)])
    }
  }
  net(){
    this.beam([0,2.7,1.8],[3.9,.24,3.5],.18,0xd6bd8c);
    for(let i=0;i<4;i++){
      this.box(3.8+i,.1,3.55+.46*i,.61,.55,.6,i%2?0xe5d6a7:0xa4372c);
      if(i)this.beam([2.9+i,.24,3.09+.46*i],[3.9+i,.24,3.55+.46*i],.14,0xd6bd8c)
    }
  }
  wake(){
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const z=side*(1.3+i*.6),x=-i*1.4-hs(i,side,4)*.83;
      this.face(i%2?0x97c5cf:0xe1f1ed,[[x,0,z],[x-1.77,0,z+.9*side],[x-.55,0,z-.39*side]])
    }
  }
}

class Harbor3D extends PropInstances3D{
  static angles={e:0,s:-Math.PI/2,w:Math.PI,n:Math.PI/2};
  constructor(V){
    super(V);this.decks=[];this.ferries=new Ferries3D();
    this.line=new THREE.Vector3();this.axis=new THREE.Vector3(1,0,0);this.turn=new THREE.Quaternion()
  }
  build(key){
    const [type,v,size,moored,color]=key.split(':');
    const m=type==='landing'||type==='raft'?new FerryModel3D(+v):new HarborModel3D(+v);
    if(type==='pier')m.pier(+size);
    else if(type==='quay')m.quay(+size,moored);
    else if(type==='rope')m.cord(0x685039);
    else if(type==='hull')m.hull(+size,+moored);
    else if(type==='rig')m.rig(+size,+moored,new THREE.Color(color).getHex());
    else m[type]();
    return {geo:m.geometry(),mat:this.solid}
  }
  begin(ports=[],time=0){
    super.begin();this.decks.length=0;this.time=reducedMotion()?0:time;
    for(const t of ports){
      const p=pierOf(t),lv=bldLv(t,'port');
      if(!p||!lv)continue;
      const len=10+6*lv,a=Harbor3D.angles[p.dir],dx=Math.cos(a),dz=-Math.sin(a);
      const y=liftAt(p.x-2*dx,p.y-2*dz)+.28;
      // (a city's or a town's: a stone quay in its builders' stone, wider than a jetty; world/lots.js HARBOUR)
      const quay=isHarbour(t),look=quay&&OUTPOST_ART.dress[holdingCulture(t)]?holdingCulture(t):'';
      this.decks.push(quay?{x:p.x,z:p.y,y,dx,dz,len,half:HARBOUR.half+.25}:{x:p.x,z:p.y,y,dx,dz,len});
      this.add((quay?'quay:':'pier:')+Math.abs(t.seed%3)+':'+len+(quay?':'+look:''),p.x,y,p.y,1,a);
      for(const o of estateBoats(t,lv))if(inSight(o.x,o.y))this.moored(o,y)
    }
  }
  stand(x,z,lift,other){
    for(const d of this.decks){
      const u=x-d.x,v=z-d.z,t=u*d.dx+v*d.dz;
      if(t>=0&&t<=d.len&&Math.abs(v*d.dx-u*d.dz)<(d.half??3.6))return d.y-lift
    }
    return other
  }
  rope(x,y,z,X,Y,Z,width=.18){
    const d=this.line.set(X-x,Y-y,Z-z),length=d.length();
    if(length<.01)return;
    this.turn.setFromUnitVectors(this.axis,d.normalize());
    this.matrix.makeRotationFromQuaternion(this.turn).scale(this.scale.set(length,width,width)).setPosition(x,y,z);
    this.put('rope:0')
  }
  moored(o,deck){
    const a=o.dir<0?Math.PI:0,y=this.boat(o,a,true);
    for(const [x0,,X,Z] of o.ropes){
      const x=o.x+(x0<o.x?-1:1)*(o.big?12.52:6.44),z=o.y;
      const h=y+(o.big?6.72:2.93);
      const mx=(x+X)/2,my=(h+deck)/2-1,mz=(z+Z)/2;
      this.rope(x,h,z,mx,my,mz);this.rope(mx,my,mz,X,deck-.1,Z)
    }
  }
  static heading(s){
    const j=s.path?.[s.i],last=s.path?.[s.i-1];
    if(j==null&&last==null)return s.dir<0?Math.PI:0;
    const x=i=>(i%MW+.5)*TILE,z=i=>(Math.floor(i/MW)+.5)*TILE;
    if(j==null){
      const prev=s.path[s.i-2];
      return prev==null?(s.dir<0?Math.PI:0):Math.atan2(z(prev)-z(last),x(last)-x(prev))
    }
    let dx=x(j)-s.x,dz=z(j)-s.y;
    const next=s.path[s.i+1],d=Math.hypot(dx,dz);
    if(next!=null&&d<7){
      const turn=(7-d)*.36/TILE;
      dx+=(x(next)-x(j))*turn;dz+=(z(next)-z(j))*turn
    }
    return Math.atan2(-dz,dx)
  }
  // Guide only the drawn ship into the channel. Keep its path and arrival time in the simulation.
  static passage(x,z,a,big,bridges){
    if(!bridges?.length)return null;
    const near=bridgeTiles(bridges).get(Math.floor(z/TILE)*MW+Math.floor(x/TILE));
    const K=WORLD3D.bridge,length=big?13.5:7,width=big?K.cog:5;
    let best=null;
    for(const b of near||[]){
      if(!b.pr||b.pic?.none)continue;
      const dx=x-b.mx,dz=z-b.my,d=dz*b.ux-dx*b.uy;
      const gap=Math.abs(d)-b.hw-Math.hypot(length,width)-2.5;
      if(gap>=K.approach||best&&gap>=best.gap)continue;
      const span=BridgeSpan3D.of(b),t=dx*b.ux+dz*b.uy-span.start;
      if(!span.navigable||t<span.a-length||t>span.b+length)continue;
      const along=Math.cos(a)*b.ux-Math.sin(a)*b.uy,cross=-Math.sin(a)*b.ux-Math.cos(a)*b.uy;
      if(Math.abs(cross)<.01&&Math.abs(d)>b.hw+width)continue;
      const off=Math.max(span.a-t,t-span.b,0);
      const f=clamp(1-Math.max(gap/K.approach,off/length),0,1),k=f*f*(3-2*f);
      const turn=Math.atan2(along,Math.abs(cross))*(cross<0?-1:1);
      const mid=(span.left+span.right)/2,limit=Math.max(0,(span.right-span.left-K.channel)/2);
      const u=clamp(t,mid-limit,mid+limit),shift=(u-t)*k;
      const ceiling=Math.min(span.soffit(u-width,b.stone),span.soffit(u+width,b.stone));
      best={x:x+b.ux*shift,z:z+b.uy*shift,a:a-turn*k,ceiling,k,gap}
    }
    return best
  }
  boat(s,a,moored){
    const big=!!s.big,v=Math.abs((s.seed|0)%3);
    const pass=!moored&&Harbor3D.passage(s.x,s.y,a,big,WorldArt.plan?.ways?.bridges);
    const x=pass?pass.x:s.x,z=pass?pass.z:s.y;
    if(pass)a=pass.a;
    const y=up3(x,z)+.16+.15*Math.sin(this.time*(moored?1.3:2)+s.seed);
    const key=v+':'+Number(big)+':'+Number(moored);
    this.add('hull:'+key,x,y,z,1,a);
    if(big||v===2){
      const mast=big?23.5:8.4;
      const rig=pass?1-pass.k*(1-clamp((pass.ceiling-y-.55)/mast,0,1)):1;
      const style=v+':'+Number(big)+':'+Number(moored||rig<.98);
      this.add('rig:'+style+':'+(big&&s.col||'#a8483a'),x,y,z,1,a,rig)
    }
    if(!moored&&s.state==='fish')this.add('net:0',x,y,z,1,a);
    else if(!moored){
      const r=(big?10.9:5.36)+.42*Math.sin(this.time*6+s.seed);
      this.add('wake:0',x-r*Math.cos(a),y+.11,z+r*Math.sin(a),big?1.48:.91,a)
    }
    return y
  }
  sail(s,ents,cam){
    this.boat(s,Harbor3D.heading(s),false);
    if(DEV.on&&s.k==='trade'&&s.fromYou()<110)ents.push({x:s.x,y:s.y,f:()=>
      txt('Trade ship',s.x-cam.x,s.y-cam.y-25,hostileTo(s.fac)?'#ff9a90':'#e8d8a0','center')})
  }
}
