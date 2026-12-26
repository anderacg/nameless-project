'use strict';

// The live picture has finer damage than the two states saved by Scars.
class WallDamage3D{
  static bursts=4;
  static life=1.15;
  static variants=new WeakMap();
  static hit(pic,s){
    const hp=s.hp/s.hp0,level=hp>.75?0:hp>.5?1:hp>.25?2:3;
    if(!level||pic.wear.get(s.w[0])===level)return;
    for(const w of s.w)pic.wear.set(w,level);
    pic.wearKey=Array.from(pic.wear).join(';')
  }
  static repair(sc){
    if(!sc||sc.wear||!(sc.hurt?.length||sc.holes))return 0;
    return clamp(3-Math.floor(3*(G.day-sc.day)/SETTLEMENT.scar.days),0,3)
  }
  static key(sc){
    return sc?.wear?'live'+(sc.wearKey||''):'3D'+this.repair(sc)
  }
  constructor(L,sc,skip,hurt){
    this.skip=skip;this.W=L.S;this.repair=WallDamage3D.repair(sc);
    const levels=this.levels=new Uint8Array(L.S*L.S);
    for(const i of hurt)levels[i]=2;
    if(sc.wear&&L.under)for(const [w,level] of sc.wear)for(const i of L.under(w))levels[i]=level;
    if(L.fore)for(let i=0;i<levels.length;i++)if(L.fore[i])levels[i]=levels[L.host[i]];
    for(const i of skip)levels[i]=0;
    for(const q of L.towers)levels[q.y*L.S+q.x]=0
  }
  // Straight pieces and heaps share a small set of variants across all holdings.
  variant(m,key,make){
    const R=m.R,K=WallDamage3D.variants;
    if(!K.has(R))K.set(R,new Map());
    const variants=K.get(R);
    if(!variants.has(key))variants.set(key,{...R,damage:make()});
    return {...m,R:variants.get(key)}
  }
  straight(m,r,x,y,outer){
    const level=this.levels[y*this.W+x],side=outer.indexOf(true);
    if(!level||side<0||!m?.R)return null;
    const seed=(x+y)%4;
    return this.variant(m,[side,level,this.repair,seed].join(),()=>{
      const b=new WallBreak3D(r,seed,this.repair);
      b.edge(side,level,r.batter?.[1]||0);
      return b
    })
  }
  corner(R,r,d){
    if(d.arc)return this.turn(R,r,d);
    const b=new WallBreak3D(r,d.k,this.repair),s=(d.c-2)*TILE,k=Math.SQRT1_2;
    // Project each standing cell centre onto the outer edge, halfway between the two rows.
    for(let j=-2;j<d.c;j++){
      const v=d.c-2-j,a=MapPlan.cell(d,j,v,this.W),c=MapPlan.cell(d,j+1,v-1,this.W);
      const inner=MapPlan.cell(d,j+1,v,this.W);
      const level=this.levels[inner]||this.levels[a]||this.levels[c];
      if(!level||this.skip.has(inner)||this.skip.has(a)&&this.skip.has(c))continue;
      const u=(j+.5)*TILE;
      b.span(d.sx*u,d.sy*(s-u),-d.sx*k,-d.sy*k,TILE*k,level)
    }
    return b.spans.length?{...R,damage:b,transient:true}:R
  }
  // A curved corner: a span for each stretch of a tile along its outer face, by the half tile under its middle.
  turn(R,r,d){
    const b=new WallBreak3D(r,d.k,this.repair),c=d.c*TILE,n=Math.max(1,Math.round((c+TILE)*Math.PI/2/TILE));
    const half=(c+2*TILE)*Math.PI/4/n,out=c+2*TILE-(r.batter?.[1]||0);
    for(let j=0;j<n;j++){
      const a=(j+.5)*Math.PI/2/n,cos=Math.cos(a),sin=Math.sin(a);
      const at=k=>MapPlan.cell(d,Math.floor((c-(c+k*TILE)*cos)/TILE),Math.floor((c-(c+k*TILE)*sin)/TILE),this.W);
      const inner=at(.5),outer=at(1.5),level=this.levels[inner]||this.levels[outer];
      if(!level||this.skip.has(inner)||this.skip.has(outer))continue;
      b.span(d.sx*(c-out*cos),d.sy*(c-out*sin),-d.sx*cos,-d.sy*sin,half,level)
    }
    return b.spans.length?{...R,damage:b,transient:true}:R
  }
  rubble(m,r,x,y,seed,ring){
    if(!m?.R)return m;
    const side=[[0,-1],[0,1],[-1,0],[1,0]].findIndex(([dx,dy])=>ring(x+dx,y+dy));
    return this.variant(m,['heap',side,seed,this.repair].join(),()=>{
      const b=new WallBreak3D(r,seed,this.repair);
      b.heap=side;
      return b
    })
  }
  static fall(w,s,t){
    if(!WORLD3D.on||reducedMotion())return;
    const list=w.pic.falls;
    if(list.length>=this.bursts)list.shift();
    list.push({t,tiles:s.w,wood:w.kind==='stake',h:w.z/2})
  }
  static effects(fx){
    const list=RingWorks.live()?.pic.falls;
    if(!list?.length)return;
    while(list.length&&B.t-list[0].t>=this.life)list.shift();
    if(reducedMotion())return;
    for(const q of list)this.burst(fx,q,(B.t-q.t)/this.life)
  }
  static burst(fx,q,p){
    for(let i=0;i<12;i++){
      const w=q.tiles[i%q.tiles.length],tx=w%MW,ty=Math.floor(w/MW);
      if(!seenTile(tx,ty))continue;
      const x=(tx+.5)*TILE,z=(ty+.5)*TILE,y=TownWall.liftOn(x,z);
      const a=hs(w,i,7)*Math.PI*2,k=hs(w,i,8),r=(.15+p)*TILE*(.45+k*.6);
      const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
      if(i<8){
        const h=q.h*(.34+k*.66+p-3.2*p*p);
        if(h>0)fx.add('chip',X,y+h,Z,.85+k,a+p*7,q.wood?2+k:1+k,.36,q.wood?.16:.31,q.wood?.06:.27)
      }else{
        const size=(3+k*3)*Math.sin(Math.PI*p);
        fx.add('smoke',X,y+p*(4+3*k),Z,size,a+p,size*.88,.52,.42,.31)
      }
    }
  }
}

// Local coordinates along the wall, out from its surface and above the ground.
class WallBreak3D extends Site3D{
  constructor(row,seed,repair){
    super({seed},[]);this.row=row;this.wood=!!DefenceArt.timber[row.mat];
    this.repair=repair;this.spans=[]
  }
  edge(side,level,inset){
    const [nx,ny]=[[0,-1],[0,1],[-1,0],[1,0]][side],h=TILE/2;
    this.span(h+nx*(h-inset),h+ny*(h-inset),nx,ny,h,level)
  }
  span(x,y,nx,ny,half,level){
    const seed=this.seed+this.spans.length;
    this.spans.push({x,y,nx,ny,half,level,seed,offset:(hs(seed,1,13)-.5)*half*.8})
  }
  orient({x,y,nx,ny}){
    this.point=(u,v,z)=>[x+u*ny+v*nx,y-u*nx+v*ny,z]
  }
  // Open the skin onto recessed masonry. Keep the deck continuous until the section actually falls.
  cut(f,[x,y,z]){
    const h=this.row.z;
    if(f.cls!=='wall'&&z<=h)return false;
    for(const s of this.spans){
      const {nx,ny,half,level}=s,dx=x-s.x,dy=y-s.y,u=dx*ny-dy*nx,v=dx*nx+dy*ny;
      if(Math.abs(u)>half||v<-(this.row.thick||2)-.8)continue;
      if(z>h+.01){
        const step=hs(Math.floor(u/2),1,s.seed+42);
        const top=level===1?(this.row.para||2)+this.row.crown[1]*(.32+.68*step):level===2?1+step*3:step*1.3;
        if(z>h+top)return true
      }
      if(f.cls!=='wall'||z>=h||v<-.6||z<=(this.row.batter?.[0]||0))continue;
      const a=Math.floor(z/2),drift=hs(a,2,s.seed)*2-1,t=z/h;
      const crack=u-s.offset+drift+(t-.65)*(s.seed%2?6:-6);
      if((t>.29&&Math.abs(crack)<.62)||(t>.64&&Math.abs(crack-10*(t-.64))<.56))return true;
      if(level===1)continue;
      const width=(level===2?half*.34:half*.78)*(.65+hs(a,1,s.seed)*.5);
      if(t>.75-level*.15&&Math.abs(crack)<width*(1-Math.abs(t-.8)))return true
    }
    return false
  }
  faces(body){
    this.out=[];
    if(this.heap!=null){
      this.debris();
      const parts=this.out;this.out=[];return parts
    }
    for(const s of this.spans){
      this.orient(s);
      const {half,level}=s,h=this.row.z,w=half-.12;
      this.face([[-w,-2,0],[w,-2,0],[w,-2,h],[-w,-2,h]],level===1?'shade':'soffit');
      if(level>1){
        for(let i=0;i<5;i++){
          const x=(i-2)*w*.36,k=hs(i,8,s.seed);
          if(this.wood){
            const z=h*(.42+.55*k);
            this.solid([[x-1,0],[x+1,0],[x+1,z-2],[x-.65,z]],-1.8,-.45,'timber');
            if(k>.53)this.beam([x,3,.5],[x+1,.4,z],1.6,'log')
          }else{
            const z=h*(.36+i*.13);
            this.box(x-1.8,x+1.8,-1.86,-.5,z,z+2.5,k>.5?'base':'shade');
            if(k>.45)this.rock(x,-2,h-.5,3.5,3,1+2*k,'base')
          }
        }
        this.scatter(half,level)
      }
      if(this.repair)this.frame(w,h)
    }
    const parts=body.concat(this.out);this.out=[];return parts
  }
  scatter(w,n){
    for(let i=0;i<n;i++){
      const x=(hs(i,3,this.seed)-.5)*1.45*w,y=3+hs(i,4,this.seed)*3;
      if(this.wood)this.beam([x-2,y,.55],[x+2,y-1,.95],1.15);
      else this.rock(x,y,-.2,2+i,2.7,1.6+i*.32,'base')
    }
  }
  debris(){
    this.point=(x,y,z)=>[x,y,z];
    for(let i=0;i<5;i++){
      const x=3+hs(i,6,this.seed)*10,y=3+hs(i,7,this.seed)*10;
      if(this.wood)this.beam([x-3,y-2,.65],[x+3,y+2,1+hs(i,8,this.seed)*2],1.5);
      else this.rock(x,y,-.4,4+i,4+i*.55,2+i*.5,i%2?'base':'soffit')
    }
    if(this.heap<0)return;
    this.edge(this.heap,0,0);this.orient(this.spans.pop());
    const h=this.row.z;
    for(let i=0;i<4;i++){
      const x=i*4-8,z=h*(.18+.48*hs(i,11,this.seed));
      if(this.wood)this.beam([x+2,-1,0],[x+1,-3,z],2.3);
      else this.solid([[x,0],[x+4,0],[x+4,z*.64],[x+.6,z]],-4,-.1,i%2?'base':'soffit')
    }
    if(this.repair)this.frame(6,h*.78)
  }
  frame(w,h){
    const top=h*(.25+.25*this.repair);
    for(const x of [-w,w])this.box(x-.65,x+.65,3,4.4,0,top+1,'timber');
    this.beam([-w,4.6,1],[w,4.6,top-1],1.1);
    for(let i=1;i<=this.repair;i++){
      const z=top*i/this.repair;
      this.box(-w-.6,w+.6,.4,4.9,z-1,z,'timber')
    }
  }
}
