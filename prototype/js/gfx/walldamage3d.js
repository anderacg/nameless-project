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
  // face: a wall row's own material. env: the land's dress (snow).
  constructor(L,sc,skip,hurt,face=r=>r.face||r.mat||'stone',env){
    this.L=L;this.face=face;this.env=env;
    this.skip=skip;this.W=L.S;this.repair=WallDamage3D.repair(sc);
    const levels=this.levels=new Uint8Array(L.S*L.S);
    for(const i of hurt)levels[i]=2;
    if(sc.wear&&L.under)for(const [w,level] of sc.wear)for(const i of L.under(w))levels[i]=level;
    if(L.fore)for(let i=0;i<levels.length;i++)if(L.fore[i])levels[i]=levels[L.host[i]];
    // The wall beside a gap is torn too.
    for(const i of skip)for(const j of [i-1,i+1,i-L.S,i+L.S])if((L.ring[j]||L.fore?.[j])&&!levels[j])levels[j]=2;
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
    const seed=(x+y)%4,deep=this.repair?this.deep(x,y,side):0;
    return this.variant(m,[side,level,this.repair,seed,deep].join(),()=>{
      const b=this.broken(r,seed);
      b.edge(side,level,r.batter?.[1]||0,deep);
      return b
    })
  }
  // How many half tiles deep the wall is behind its outer face, 0 where no open court lies behind it.
  deep(x,y,side){
    const L=this.L,[dx,dy]=[[0,1],[0,-1],[1,0],[-1,0]][side],at=n=>(y+dy*n)*this.W+x+dx*n;
    let n=1;
    while(n<4&&(L.ring[at(n)]||L.fore?.[at(n)])&&!this.skip.has(at(n)))n++;
    return n<4&&!this.skip.has(at(n))&&!L.block?.[at(n)]&&L.inside(x+dx*n,y+dy*n)?n:0
  }
  broken(r,seed){return new WallBreak3D(r,seed,this.repair,this.face(r),this.env)}
  corner(R,r,d){
    if(d.arc)return this.turn(R,r,d);
    const b=this.broken(r,d.k),s=(d.c-2)*TILE,k=Math.SQRT1_2;
    const fell=j=>this.skip.has(MapPlan.cell(d,j+1,d.c-2-j,this.W));
    // Project each standing cell centre onto the outer edge, halfway between the two rows.
    for(let j=-2;j<d.c;j++){
      const v=d.c-2-j,a=MapPlan.cell(d,j,v,this.W),c=MapPlan.cell(d,j+1,v-1,this.W);
      const inner=MapPlan.cell(d,j+1,v,this.W);
      const level=this.levels[inner]||this.levels[a]||this.levels[c];
      if(!level||this.skip.has(inner)||this.skip.has(a)&&this.skip.has(c))continue;
      const u=(j+.5)*TILE;
      b.span(d.sx*u,d.sy*(s-u),-d.sx*k,-d.sy*k,TILE*k,level,2*TILE*k);
      // Its torn ends, along the slant towards the gap.
      for(const q of [-1,1])if(j+q>=-2&&j+q<d.c&&fell(j+q)){
        const e=u+q*TILE/2;
        b.ends.push({x:d.sx*e,y:d.sy*(s-e),nx:-d.sx*k,ny:-d.sy*k,ax:q*d.sx*k,ay:-q*d.sy*k,depth:2*TILE*k,skins:3})
      }
    }
    return b.spans.length||b.ends.length?{...R,damage:b,transient:true}:R
  }
  // A curved corner: a span for each stretch of a tile along its outer face, by the half tile under its middle.
  turn(R,r,d){
    const b=this.broken(r,d.k),c=d.c*TILE,n=Math.max(1,Math.round((c+TILE)*Math.PI/2/TILE));
    const half=(c+2*TILE)*Math.PI/4/n,out=c+2*TILE-(r.batter?.[1]||0);
    for(let j=0;j<n;j++){
      const a=(j+.5)*Math.PI/2/n,cos=Math.cos(a),sin=Math.sin(a);
      const at=k=>MapPlan.cell(d,Math.floor((c-(c+k*TILE)*cos)/TILE),Math.floor((c-(c+k*TILE)*sin)/TILE),this.W);
      const inner=at(.5),outer=at(1.5),level=this.levels[inner]||this.levels[outer];
      if(!level||this.skip.has(inner)||this.skip.has(outer))continue;
      b.span(d.sx*(c-out*cos),d.sy*(c-out*sin),-d.sx*cos,-d.sy*sin,half,level,out-c,c/out)
    }
    // Its torn ends, where a standing step of the curve meets a fallen one.
    const up=this.skip.size?DefenceArt.arcStands(d,this.L,this.skip):[],R1=c+2*TILE;
    for(let j=1;j<up.length;j++)if(up[j]!==up[j-1]){
      const a=j/up.length*Math.PI/2,q=up[j]?-1:1,cos=Math.cos(a),sin=Math.sin(a);
      b.ends.push({x:d.sx*(c-R1*cos),y:d.sy*(c-R1*sin),nx:-d.sx*cos,ny:-d.sy*sin,ax:q*d.sx*sin,ay:-q*d.sy*cos,depth:2*TILE,skins:3})
    }
    return b.spans.length||b.ends.length?{...R,damage:b,transient:true}:R
  }
  // A fallen half tile: its mound's height at each corner, the wall's torn end beside it, what spills out of the line.
  rubble(m,r,x,y,seed,ring){
    if(!m?.R)return m;
    const W=this.W,L=this.L,gone=(a,b)=>a>=0&&b>=0&&a<W&&b<W&&this.skip.has(b*W+a);
    const sides=[[0,-1],[0,1],[-1,0],[1,0]],slant=L.zone?.[y*W+x]>0;
    const torn=slant?0:sides.reduce((n,[dx,dy],i)=>n|(ring(x+dx,y+dy)?1<<i:0),0);
    const open=sides.reduce((n,[dx,dy],i)=>n|(!ring(x+dx,y+dy)&&!gone(x+dx,y+dy)&&!L.wet?.(x+dx,y+dy)?1<<i:0),0);
    const join=sides.reduce((n,[dx,dy],i)=>n|(gone(x+dx,y+dy)?1<<i:0),0);
    const lie=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
      let up=0,down=0;
      for(const [a,b] of [[-1,-1],[0,-1],[-1,0],[0,0]]){
        const X=x+u+a,Y=y+v+b;
        if(gone(X,Y))down++;else if(ring(X,Y))up++
      }
      return up?down>1?2:1:down===4?3:0
    });
    return this.variant(m,['heap',torn,open,join,lie.join(''),seed,this.repair].join(),()=>{
      const b=this.broken(r,seed);
      b.heap={torn,open,join,lie};
      return b
    })
  }
  static fall(w,s,t){
    if(!WORLD3D.on||reducedMotion())return;
    const list=w.pic.falls;
    if(list.length>=this.bursts)list.shift();
    const wood=w.kind==='stake',row=w.plan?.def?.wallRow(w.plan.def.at(...w.plan.spot(s.w[0])));
    const [lit,,deep]=PX.modelTones(WallBreak3D.ground(row?.face||row?.mat||(wood?'log':'stone'))),lin=c=>c.map(v=>(v/255)**2.2);
    list.push({t,tiles:s.w,wood,h:w.z/2,lit:lin(lit),deep:lin(deep)})
  }
  static effects(fx){
    const list=RingWorks.live()?.pic.falls;
    if(!list?.length)return;
    while(list.length&&B.t-list[0].t>=this.life)list.shift();
    if(reducedMotion())return;
    for(const q of list)this.burst(fx,q,(B.t-q.t)/this.life)
  }
  // The stretch comes down: its stones drop from their own heights, the lowest first, and bounce once. Then the dust rolls out.
  static burst(fx,q,p){
    const {stones,puffs}=WALL_BREAK.fall;
    for(let i=0;i<stones+puffs;i++){
      const w=q.tiles[i%q.tiles.length],tx=w%MW,ty=Math.floor(w/MW);
      if(!seenTile(tx,ty))continue;
      const x=(tx+hs(w,i,5))*TILE,z=(ty+hs(w,i,6))*TILE,y=TownWall.liftOn(x,z);
      const a=hs(w,i,7)*Math.PI*2,k=hs(w,i,8);
      if(i<stones){
        if(p>.86)continue;
        const top=q.h*(i+1)/stones,t=Math.max(0,p-.012*i)*this.life,land=Math.sqrt(2*top/60),out=(2+7*k)*Math.min(1,t/land);
        const h=t<land?top-30*t*t:Math.max(0,(t-land)*(6+4*k)-30*(t-land)**2),s=q.wood?4+3*k:1.5+1.7*k;
        fx.add(q.wood?'log':'block',x+Math.cos(a)*out,y+h+.7,z+Math.sin(a)*out,s,a+Math.min(t,land)*6,s,...(k>.45?q.lit:q.deep))
      }else{
        const r=(.2+1.1*p)*TILE*(.3+k*.7),s=(3+4*k)*Math.sin(Math.PI*Math.sqrt(p));
        fx.add('dust',x+Math.cos(a)*r,y+.8+p*(2+7*k),z+Math.sin(a)*r,s,a+p,s*.85,.4,.34,.27)
      }
    }
  }
}

/* What a fallen or battered wall shows: its own stone, brick or timber (the owner, 2026-12-26: "Check wall collapse models and
   update accordingly"). fall: how many stones and puffs of dust as it comes down; tooth: how high a torn end's courses step, by its kind of masonry; block: its loose stones' size
   (long, deep, high), chunk: they come away as lumps of several bricks; mound: the heap's height at its corners (open ground, by
   the wall's face, by its middle, the gap's own middle: low enough to walk over); out: how far stones roll. Model px. */
const WALL_BREAK={
  fall:{stones:16,puffs:18},
  tooth:{coursed:8,smooth:6,rubble:5,field:6,block:8,strapped:8,brick:6,laced:8,slab:9,inlaid:6},
  block:{coursed:[6.5,4.6,4],smooth:[8,5,5.4],rubble:[4.6,3.8,3],field:[4.8,4.4,3.8],block:[8,6,6],strapped:[8,6,6],brick:[5,4,4],laced:[6,4.6,4.2],slab:[8.5,4.6,3.6],inlaid:[7.5,5,5]},
  round:{rubble:1,field:1},chunk:{brick:1,laced:1},mound:[0,3.5,9,3],bank:[0,6,13,4],out:[3,8]
};

// Local coordinates along the wall, out from its surface and above the ground.
class WallBreak3D extends Site3D{
  // A material's tones, or its base's where it is only a pattern (stakes are logs).
  static ground(mat){return PX.modelTones(mat)?mat:DefenceArt.timber[mat]?'log':'stone'}
  constructor(row,seed,repair,face=row.face||row.mat||'stone',env){
    super({seed},[]);this.row=row;this.mat=face;this.wood=DefenceArt.wooden(face);
    this.repair=repair;this.spans=[];this.ends=[];
    this.kind=PX.MODEL_EXTRA.textures[face]||'coursed';this.soil=face==='soil';
    this.log=PX.DEFENCE.skins[face]?.log||'log';
    this.tones=PX.modelTones(WallBreak3D.ground(face));this.logs=PX.modelTones(this.log);
    this.snow=env==='frost'
  }
  /* Its faces, painted: stone a cut stone's own, one tone each; core the wall's fill, stones in mortar; deep what is seen in a
     hole; skin the wall's face, its courses at their height; lump the same on a piece that has come away; bark, wood and split a
     timber's side along its grain, a plank's, and its fresh break. Snow lies on a cold wall's as on its top. */
  face(points,mat){
    super.face(points,mat);
    const f=this.out.at(-1),T=this.tones,L=this.logs,id=this.out.length+31*this.seed,k=hs(id,3,71);
    const tone=(c,m)=>[...c.map(v=>Math.min(255,Math.round(v*m))),255],grain=(u,v,w)=>1-w/2+w*hs(Math.floor(u),Math.floor(v),id);
    const paint={
      stone:(u,v)=>tone(T[k<.32?0:k<.85?1:2],grain(u,v,.13)),
      core:(u,v)=>{const q=hs(Math.floor(u/2.6),Math.floor(v/2),id+5);return tone(T[q<.24?1:q<.8?2:3],grain(u,v,.16))},
      deep:(u,v)=>tone(T[3],.62*grain(u,v,.2)),
      lump:(u,v)=>PX.faceTexel({seed:7},f,u,v),
      bark:(u,v)=>{const q=hs(Math.floor(v*1.2),Math.floor(u/7),id);return tone(L[q<.25?0:q<.8?1:2],grain(u,v,.08))},
      wood:(u,v)=>{const q=hs(Math.floor(u*1.3),Math.floor(v/8),id);return tone(T[q<.25?0:q<.8?1:2],grain(u,v,.08))},
      split:(u,v)=>tone(L[0],(.9+.16*k)*grain(u,v,.18))
    }[mat];
    if(mat==='skin'||mat==='lump')f.mat=this.mat;
    if(!paint)return;
    if(mat!=='lump')f.mat=WallBreak3D.ground(mat==='bark'||mat==='split'?this.log:this.mat);
    // Up is up whichever way the corners were given.
    const snow=this.snow&&mat!=='deep'&&Math.abs(f.tn[2])>.62?SETTLE_ART.dress.frost.ramp:null;
    f.paint=snow?(u,v)=>{const q=hs(Math.floor(u),Math.floor(v),id+9);return q<.82?tone(rgbOf(snow[q<.3?0:q<.7?1:2]),1):paint(u,v)}:paint
  }
  edge(side,level,inset,deep=0){
    const [nx,ny]=[[0,-1],[0,1],[-1,0],[1,0]][side],h=TILE/2;
    this.span(h+nx*(h-inset),h+ny*(h-inset),nx,ny,h,level,deep&&deep*TILE-inset)
  }
  // back: how far behind its outer face the inner one is (0: none to work from), narrow: how much shorter that is.
  span(x,y,nx,ny,half,level,back=0,narrow=1){
    const seed=this.seed+this.spans.length;
    this.spans.push({x,y,nx,ny,half,level,back,narrow,seed,offset:(hs(seed,1,13)-.5)*half*.8})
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
    if(this.heap){
      this.debris();
      const parts=this.out;this.out=[];return parts
    }
    for(const s of this.spans){
      this.orient(s);
      const {half,level}=s,h=this.row.z,w=half-.12;
      this.face([[-w,-2,0],[w,-2,0],[w,-2,h],[-w,-2,h]],'deep');
      if(level>1){
        for(let i=0;i<5;i++){
          const x=(i-2)*w*.36,k=hs(i,8,s.seed);
          if(this.wood){
            const z=h*(.42+.55*k);
            this.solid([[x-1.2,0],[x+1.2,0],[x+1.2,z-3],[x-.5,z]],-1.8,-.5,'wood');
            if(k>.6)this.trunk([x,2.6,.8],[x+1.4,.2,z*.8],.9,true)
          }else{
            // Broken courses in the hole, no two standing out as far.
            const z=h*(.36+i*.13);
            this.box(x-2.2,x+2.2,-1.86,-.95+.6*k,z,z+3.4,'core');
            if(k>.55)this.stone(x,-3,h,.62,'top'+i)
          }
        }
        this.scatter(half,level)
      }
      if(this.repair&&s.back)this.frame(s,h)
    }
    for(const e of this.ends)this.tear(e);
    const parts=body.concat(this.out);this.out=[];return parts
  }
  // A few stones or splinters at a battered wall's foot.
  scatter(w,n){
    for(let i=0;i<n+1;i++){
      const x=(hs(i,3,this.seed)-.5)*1.45*w,y=2.5+hs(i,4,this.seed)*4;
      if(this.wood)this.trunk([x-2.4,y,.6],[x+2.4,y-1.2,.8],.6,true);
      else this.stone(x,y,0,.5+.22*i,'foot'+i)
    }
  }
  // Where along (a: into the gap) and across (v: in from the outer face) a torn end's points are.
  toward({x,y,nx,ny,ax,ay}){
    this.point=(a,v,z)=>[x+ax*a-nx*v,y+ay*a-ny*v,z]
  }
  /* A wall's torn end, e.depth px deep from its outer face, e.skins its faces that are the wall's own (1 the outer, 2 the inner).
     Masonry: its courses left standing out by turns, longest at the foot, the fill between its two faces further gone. Timber:
     its uprights snapped one below another, its walk's boards and beams hanging out over them. */
  tear(e){
    this.toward(e);
    if(this.wood)return this.snapped(e);
    if(this.soil)return;
    const h=this.row.z,D=e.depth,[bh,bo]=this.row.batter||[0,0],n=Math.max(2,Math.round(D/5.4)),step=WALL_BREAK.tooth[this.kind]||6,m=Math.ceil(h/step),R=i=>hs(this.seed*7+i,Math.round(e.x*3+e.y*5),83);
    this.face([[.2,.3,0],[.2,D-.3,0],[.2,D-.3,h-.2],[.2,.3,h-.2]],'core');
    for(let i=0;i<n;i++){
      const outer=!i&&e.skins&1,inner=i===n-1&&e.skins&2,skin=outer||inner;
      let below=99;
      for(let j=0;j<m;j++){
        const z=j*step,Z=Math.min(h-.05,z+step),t=(z+Z)/2/h,far=(1-t)**1.15*(skin?9.5:7)+(skin?1.6:.4)+R(i*31+j)*(skin?3.4:2.2);
        if(t>.8&&R(i*17+j+200)<.3){below=0;continue}
        const a=outer?(z<bh?.12:bo+.12):i*D/n,b=inner?D-.12:(i+1)*D/n,q=skin?'stone':'core';
        this.face([[-5,b,Z],[far,b,Z],[far,a,Z],[-5,a,Z]],q);
        this.face([[far,a,z],[far,b,z],[far,b,Z],[far,a,Z]],q);
        this.face([[-5,a,z],[far,a,z],[far,a,Z],[-5,a,Z]],outer?'skin':'core');
        this.face([[far,b,z],[-5,b,z],[-5,b,Z],[far,b,Z]],inner?'skin':'core');
        if(far>below)this.face([[below-.1,a,z],[far,a,z],[far,b,z],[below-.1,b,z]],'deep');
        below=far
      }
    }
  }
  snapped(e){
    const h=this.row.z,D=e.depth,R=i=>hs(this.seed*7+i,Math.round(e.x*3+e.y*5),89);
    this.face([[.15,.4,0],[.15,D-.4,0],[.15,D-.4,h-1.4],[.15,.4,h-1.4]],'deep');
    // The two faces' uprights, each cut off where it broke.
    for(const [side,v] of [[1,.15],[2,D-2.35]])if(e.skins&side)for(let i=0;i<4;i++){
      const a=i*2.7,b=a+2.4,z=h*(1-.2*i-.12*R(i+side*9)),lean=R(i+side*13)*1.6;
      this.face([[a,v,0],[b,v,0],[b+lean,v,z-2.5],[a+lean,v,z]],'wood');
      this.face([[b,v+2.2,0],[a,v+2.2,0],[a+lean,v+2.2,z],[b+lean,v+2.2,z-2.5]],'wood');
      this.face([[b,v,0],[b,v+2.2,0],[b+lean,v+2.2,z-2.5],[b+lean,v,z-2.5]],'wood');
      this.face([[a,v+2.2,0],[a,v,0],[a+lean,v,z],[a+lean,v+2.2,z]],'wood');
      this.face([[a+lean,v,z],[b+lean,v,z-2.5],[b+lean,v+2.2,z-2.5],[a+lean,v+2.2,z]],'split')
    }
    // The beams under its walk, and its boards over them.
    for(let v=3.5,i=0;v<D-1;v+=5,i++){
      const far=2.5+7*R(i+40);
      this.trunk([-2,v,h-2.6],[far,v,h-2.6-far*.32*R(i+50)],1.15,true);
      const q=1+6*R(i+60),drop=q*.4*R(i+70);
      this.slab([-3,v-1.6,h-1],[q,v-1.6,h-1-drop],3.6,.8)
    }
    // One long timber fallen against it.
    this.trunk([1,D*.35,h*(.5+.3*R(80))],[11,D*(.35+.4*R(81)),1.1],1.25,true)
  }
  // A board from a to b (their near edges), w wide across the wall and t thick.
  slab(a,b,w,t){
    const P=(p,v,z)=>[p[0],p[1]+v,p[2]+z];
    this.face([P(a,0,t),P(b,0,t),P(b,w,t),P(a,w,t)],'wood');
    this.face([P(b,0,0),P(a,0,0),P(a,w,0),P(b,w,0)],'wood');
    this.face([P(a,0,0),P(b,0,0),P(b,0,t),P(a,0,t)],'wood');
    this.face([P(b,w,0),P(a,w,0),P(a,w,t),P(b,w,t)],'wood');
    this.face([P(b,0,0),P(b,w,0),P(b,w,t),P(b,0,t)],'split')
  }
  // A round timber from a to b, its end at b broken to a splintered point (snap) or sawn.
  trunk(a,b,r,snap){
    const A=new THREE.Vector3(...a),E=new THREE.Vector3(...b),dir=E.clone().sub(A).normalize(),n=7;
    const u=(Math.abs(dir.z)<.9?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0)).cross(dir).normalize(),v=dir.clone().cross(u);
    const ring=(c,s,long)=>Array.from({length:n},(_,i)=>{
      const t=i*2*Math.PI/n;
      return c.clone().addScaledVector(u,Math.cos(t)*s).addScaledVector(v,Math.sin(t)*s).addScaledVector(dir,long?r*1.8*(hs(i,this.out.length,this.seed)-.25):0).toArray()
    });
    const P=ring(A,r),Q=ring(E,r*.94,snap),tip=E.clone().addScaledVector(dir,snap?-r*.5:0).toArray();
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      this.face([P[i],Q[i],Q[j]],'bark');this.face([P[i],Q[j],P[j]],'bark');
      this.face([Q[i],Q[j],tip],'split')
    }
    this.face(P,'split')
  }
  // One of its loose stones, k of its size, lying as it fell: squared with its corners knocked off, a fieldstone round.
  stone(x,y,z,k,key){
    const K=WALL_BREAK,seed=this.seed*13+[...String(key)].reduce((n,c)=>n*7+c.charCodeAt(0)|0,3),R=i=>hs(i,seed,97),[w,d,h]=(K.block[this.kind]||[6,4.6,4]).map((s,i)=>s*k*(.85+.35*R(i)));
    if(K.round[this.kind])return this.rock(x,y,z-.4,w,d,h,'stone');
    const yaw=R(4)*Math.PI,tip=(R(5)-.5)*.7,roll=(R(6)-.5)*.6,c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v,q,i)=>{
      const cut=.86+.14*R(i+10),a=u*w/2*cut,b=v*d/2*(.88+.12*R(i+20)),e=q*h*(q?.9+.1*R(i+30):1);
      return [x+a*c-b*s,y+a*s+b*c,z+e+a*tip+b*roll-.3]
    };
    const lo=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v],i)=>at(u,v,0,i)),up=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v],i)=>at(u*.96,v*.96,1,i+4)),m=K.chunk[this.kind]?'lump':'stone';
    this.face(up,m);if(Math.abs(tip)+Math.abs(roll)>.2)this.face(lo.slice().reverse(),m);
    for(let i=0;i<4;i++){const j=(i+1)%4;this.face([lo[i],lo[j],up[j],up[i]],m)}
  }
  // A fallen half tile. Its mound meets its neighbours' at the corners.
  debris(){
    this.point=(x,y,z)=>[x,y,z];
    const {torn,open,join,lie}=this.heap,K=WALL_BREAK,T=TILE,H=lie.map(i=>(this.soil?K.bank:K.mound)[i]*(this.wood?.55:1)),n=4,R=(i,j)=>hs(i,j,this.seed*11+5);
    const flat=(a,b)=>(H[0]*(1-a)+H[1]*a)*(1-b)+(H[3]*(1-a)+H[2]*a)*b;
    const edge=s=>!(join>>s&1);
    const at=(i,j)=>{
      const rim=i%n===0||j%n===0,h=flat(i/n,j/n);
      // Its outer edge just inside the wall's face.
      const x=i===0&&edge(2)?.35:i===n&&edge(3)?T-.35:i*T/n,y=j===0&&edge(0)?.35:j===n&&edge(1)?T-.35:j*T/n;
      return [x+(rim?0:(R(i,j)-.5)*2),y+(rim?0:(R(j,i+9)-.5)*2),h-.35+(rim?0:Math.min(h,2)*(R(i+20,j)-.35))]
    };
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
      this.face([a,b,c],'core');this.face([a,c,d],'core')
    }
    // Its sides go down into the ground: the piece beside it may stand a step lower.
    const down=([x,y])=>[x,y,-4];
    for(const [a,b] of [[at(n,0),at(0,0)],[at(0,n),at(n,n)],[at(0,0),at(0,n)],[at(n,n),at(n,0)]])this.face([down(a),down(b),b,a],'core');
    const lies=(x,y)=>x<0||y<0||x>T||y>T?0:flat(x/T,y/T),put=(x,y,k,i)=>{
      if(!this.wood)return this.stone(x,y,Math.max(0,lies(x,y)-.9),k,i);
      const t=R(i+60,1)*Math.PI,l=(4+4*R(i+61,2))*k,z=lies(x,y)+1,dz=(R(i+62,3)-.35)*3,p=[x-Math.cos(t)*l,y-Math.sin(t)*l],q=[x+Math.cos(t)*l,y+Math.sin(t)*l];
      if(i%3===1)this.slab([p[0],p[1],z],[q[0],q[1],Math.max(.2,z+dz)],2.6,.7);else this.trunk([...p,z],[...q,Math.max(1,z+dz)],1.1+.3*R(i,64),true)
    };
    for(let i=0;i<(this.soil?2:this.wood?3:6);i++)put(1.5+R(i,40)*(T-3),1.5+R(i,41)*(T-3),.6+.5*R(i,42),i);
    // Out of its line on open ground, the further the smaller.
    [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy],s)=>{
      if(!(open>>s&1))return;
      for(let i=0;i<(this.wood?1:3);i++){
        const u=2+R(i+s*5,50)*(T-4),o=K.out[0]+(K.out[1]-K.out[0])*(i+R(i+s*5,51))/3;
        put(dx?(dx>0?T+o:-o):u,dy?(dy>0?T+o:-o):u,.85-.18*i,10+s*4+i)
      }
    });
    // The standing wall's torn end beside it: its outer face where it looks onto open ground or water, its inner the same.
    const N=[[0,-1],[0,1],[-1,0],[1,0]];
    N.forEach(([dx,dy],s)=>{
      if(!(torn>>s&1))return;
      const across=dx?[0,1]:[2,3],bare=across.map(i=>lie[dx?(dx>0?(i?2:1):(i?3:0)):dy>0?(i===3?2:3):(i===3?1:0)]!==2);
      const [nx,ny]=N[across[bare[0]||!bare[1]?0:1]],ax=-dx,ay=-dy;
      this.tear({x:dx>0?T:dx<0?0:nx>0?T:0,y:dy>0?T:dy<0?0:ny>0?T:0,nx,ny,ax,ay,depth:T,skins:(bare[0]||bare[1]?1:0)+(bare[0]&&bare[1]?2:0)})
    })
  }
  /* The menders' scaffold, on the court's side of the wall alone (the owner, 2026-12-26: "Make sure these supporting planks are
     facing inside not expose to outside, otherwise enemy can climb"). */
  frame(s,h){
    const top=h*(.25+.25*this.repair),w=s.half*s.narrow-.12,at=this.point;
    this.point=(u,v,z)=>at(-u,-s.back-v,z);
    for(const x of [-w,w])this.box(x-.65,x+.65,3,4.4,0,top+1,'timber');
    this.beam([-w,4.6,1],[w,4.6,top-1],1.1);
    for(let i=1;i<=this.repair;i++){
      const z=top*i/this.repair;
      this.box(-w-.6,w+.6,.4,4.9,z-1,z,'timber')
    }
  }
}
