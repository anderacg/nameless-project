'use strict';

// Stages share the finished plan's coordinates, including its turn and half-depth projection.
class Worksite3D extends Site3D{
  static heights=[0,.08,.29,.51,.7,.88];
  constructor(m,stage){
    super(m,[]);
    this.stage=stage
  }
  static stage(t,l){
    if(!l)return 0;
    if(l.st==='ruined')return -1;
    const work=lotProject(t,l);
    if(l.st!=='building')return work?'upgrade':0;
    const count=this.heights.length-1;
    return 1+Math.min(count-1,Math.floor((work?workProg(t):0)*count))
  }
  static building(...a){return PX.runSteps(this.buildingSteps(...a))}
  static* buildingSteps(V,m,x,y,n,U,stage,up=z=>z){
    if(!stage||!m)return yield* Market3D.buildingSteps(V,m,x,y,n,U,Fort3D,up);
    const site=new Worksite3D(m,stage);
    const mesh=yield* (stage==='upgrade'?Market3D.buildingSteps(V,m,x,y,n,U,site,up):modelMeshSteps(V,m,x,y,n,U,site,up));
    if(mesh&&site.deck){
      const {left,right,front,high,low}=site.deck,q=n/m.cell;
      mesh.userData.deck={left:left*q,right:right*q,front:front*q,high:up(high*q),low:up(low*q)}
    }
    return mesh
  }
  static crew(mesh,t,l,k,place){
    const {left,right,front,high,low}=mesh.userData.deck,P=mesh.position,n=l.n*TILE;
    siteCrew(n,l.seed,left/k,left/k,right/k,(i,u,pose,face,strike,load)=>{
      const x=P.x+u*k,y=P.z+front+(i<0?4*k:0),lift=P.y+(i<0?0:i?low:high);
      place(x,y,lift,(X,Y)=>{
        if(strike)spark(X+face*5*k,Y-9*k);
        drawFig(figWorker('builder',t.races?.[0],(l.seed+(i<0?3:i))%4,pose,load),X,Y,face,k)
      })
    })
  }
  faces(m,faces){
    const plan=Fort3D.faces(m,faces);
    const bounds=Fort3D.bounds((plan.length?plan:m.px.F.filter(f=>!f.ghost&&f.P)).flatMap(f=>f.P));
    const top=bounds.h+bounds.z;
    // Pick structural walls, ignoring fences, yard furniture and chimney pots.
    const groups=this.parts;
    for(const f of plan){
      if(f.cls!=='wall'||f.gable)continue;
      if(!groups.has(f.part))groups.set(f.part,[]);
      groups.get(f.part).push(f)
    }
    const bodies=[];
    for(const [name,walls] of groups){
      const b=Fort3D.bounds(walls.flatMap(f=>f.P));
      b.y/=PX.MODEL_CAMERA.depth;b.d/=PX.MODEL_CAMERA.depth;
      if(Math.min(b.w,b.d)>=9&&b.z<top*.55&&b.h>=4)bodies.push({...b,name,walls})
    }
    bodies.sort((a,b)=>b.w*b.d*b.h-a.w*a.d*a.h);
    if(!bodies.length){
      const b=bounds;
      bodies.push({...b,y:b.y/PX.MODEL_CAMERA.depth,d:b.d/PX.MODEL_CAMERA.depth,walls:[]})
    }
    const main=bodies[0];
    if(this.stage===-1){
      const done=[];
      for(const b of bodies){
        if(done.some(q=>Math.abs(q.x-b.x)<(q.w+b.w)*.36&&Math.abs(q.y-b.y)<(q.d+b.d)*.36))continue;
        this.ruin(plan,b,top);
        done.push(b);
        if(done.length===5)break
      }
    }else{
      const full=this.stage==='upgrade',cut=top*(full?.57:Worksite3D.heights[this.stage]);
      if(full)this.out.push(...plan);
      else this.raise(plan,main,cut);
      this.scaffold(main,Math.min(cut,main.z+main.h+4),full)
    }
    return this.out.sort((a,b)=>(b.fh||0)-(a.fh||0))
  }
  texel(m,f,u,v){
    const c=PX.faceTexel(m,f,u,v);
    if(this.stage==='upgrade')return c;
    if(c[3]===254)return [38,31,27,255];
    if(this.stage!==-1||f.mat==='dark')return c;
    const ash=hs(Math.floor(u/2),Math.floor(v/2),this.seed),k=.38+ash*.29;
    return [18+c[0]*k,14+c[1]*k,12+c[2]*k,255]
  }
  // Keep the original texture axes on cut faces. Intersections at a vertex belong to the vertex alone.
  static below(f,z){
    const P=[];
    for(let i=0;i<f.P.length;i++){
      const a=f.P[i],b=f.P[(i+1)%f.P.length];
      if(a[2]<=z)P.push(a);
      if((a[2]-z)*(b[2]-z)<0){
        const t=(z-a[2])/(b[2]-a[2]);
        P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z])
      }
    }
    return P.length>=3?{...f,P}:null
  }
  raise(plan,b,cut){
    const {x,y,w,d}=b;
    const rafters=new Set(),eaves=b.z+b.h;
    for(const f of plan){
      if(f.sm)continue;// (wheels and slanted beams go up last, whole)
      if(f.part===b.name&&f.cls==='roof'&&cut>=eaves)this.rafters(f,cut,rafters);
      const part=Worksite3D.below(f,cut);
      if(!part)continue;
      this.out.push({...part,dec:null});
      if(f.cls!=='wall'||f.P[0][2]!==0||f.P[1][2]!==0||f.P[2][2]<4)continue;
      const end=p=>[p[0],p[1]/PX.MODEL_CAMERA.depth,1.05];
      if(Math.hypot(f.P[0][0]-f.P[1][0],f.P[0][1]-f.P[1][1])>7)this.beam(end(f.P[0]),end(f.P[1]),2.1,'stone')
    }
    if(this.stage>=4)return;
    const z=Math.min(2.5,cut*.4);
    for(let i=0;i<3;i++){
      const v=y+(i-1)*Math.min(3,d*.13);
      this.box(x-w*.28,x+w*(.24+hs(i,0,this.seed)*.12),v-1,v+1,0,z+i*.16,'plank')
    }
  }
  // Continue exposed hips and ridges above the last course of tiles.
  rafters(f,cut,seen){
    for(let i=0;i<f.P.length;i++){
      const a=f.P[i],b=f.P[(i+1)%f.P.length];
      if(Math.max(a[2],b[2])<=cut||a[2]===b[2]&&a[2]<=f.O[2])continue;
      const key=[a.join(),b.join()].sort().join('|');
      if(seen.has(key))continue;
      seen.add(key);
      const at=([x,y,z])=>[x,y/PX.MODEL_CAMERA.depth,z-.8];
      if(Math.hypot(...a.map((v,j)=>v-b[j]))>2)this.beam(at(a),at(b),1.5)
    }
  }
  scaffold(b,cut,full){
    const span=clamp(b.w*(full?.46:.92),14,74),right=b.x+(full?b.w:span)/2,left=right-span;
    const front=b.y+b.d/2+4,bays=Math.ceil(span/17),step=span/bays;
    const high=Math.max(4,cut-3),levels=Math.ceil(high/13),rise=high/levels;
    this.deck={left,right,front,high,low:high-rise};
    for(let i=0;i<=bays;i++){
      const x=left+step*i;
      for(const v of [front-2.5,front+2.5])this.box(x-.72,x+.72,v-.72,v+.72,0,high+4.5,'timber');
      if(i<bays)for(let j=0;j<levels;j++){
        const a=rise*j,h=a+rise;
        this.beam([x,front+3.1,i%2?h-.6:a+.6],[x+step,front+3.1,i%2?a+.6:h-.6],1.05,'log')
      }
    }
    for(let j=1;j<=levels;j++){
      const h=j*rise;
      for(const v of [front-1.4,front+1.4])this.box(left-1,right+1,v-1.33,v+1.33,h-1.1,h,'plank');
      for(let i=0;i<=bays;i++){
        const x=left+step*i;
        this.box(x-1,x+1,front-3.7,front+3.7,h-2.1,h-1.1,'log');
        this.box(x-.95,x+.95,front+1.55,front+3.45,h+.2,h+1.2,'rope')
      }
    }
    if(high<7)return;
    const rail=x=>[x,front+3.6,high+4];
    this.beam(rail(left),rail(right),.95,'log');
    const rung=(x,h)=>[x,front+4.1+(high-h)*.24,h];
    for(const x of [left+1,left+5])this.beam(rung(x,0),rung(x,high+.5),.9,'plank');
    for(let z=2;z<high;z+=2.8)this.beam(rung(left+1,z),rung(left+5,z),.75,'log')
  }
  ruin(plan,b,top){
    const {x,y}=b,D=PX.MODEL_CAMERA.depth,seed=this.seed+Math.round(x*13+y*37);
    const limit=Math.min(top*.52,b.z+b.h),size=Math.min(b.w,b.d,52);
    let id=0;
    for(const f of b.walls){
      if(f.P.length!==4)continue;
      const [a,c]=f.P,dx=c[0]-a[0],dy=(c[1]-a[1])/D,len=Math.hypot(dx,dy);
      if(len<.5||a[2]!==c[2])continue;
      const count=Math.ceil(len/7),at=(i,z)=>[a[0]+dx*i/count,a[1]/D+dy*i/count,z];
      const sign=dx*(y-a[1]/D)-dy*(x-a[0])>0?1:-1;
      const inner=([u,v,z])=>[u-sign*dy/len*1.8,v+sign*dx/len*1.8,z];
      for(let i=0;i<count;i++){
        const r=hs(id++,3,seed),back=at(i+.5,0)[1]<y;
        const h=limit*((back?.54:.12)+r*.46);
        if(!back&&r<.17)continue;
        const A=at(i,0),B=at(i+1,0),C=at(i+1,h),E=at(i,h);
        const outside=[A,B,C,E],inside=outside.map(inner);
        this.out.push({...f,dec:null,P:outside.map(p=>this.point(...p))});
        this.face(inside.slice().reverse(),f.mat);
        this.face([E,C,inside[2],inside[3]],'darkrock');
        this.face([A,E,inside[3],inside[0]],'darkrock');
        this.face([B,C,inside[2],inside[1]],'darkrock')
      }
    }
    this.debris(b,size,limit,seed);
    const roof=plan.find(f=>f.cls==='roof'&&f.rf&&f.part===b.name);
    if(roof&&size>11)this.fallenRoof(b,size,limit,roof)
  }
  debris({x,y,w,d},size,limit,seed){
    const rim=Array.from({length:9},(_,i)=>{
      const a=i*Math.PI*2/9,r=.42+hs(i,4,seed)*.09;
      return [x+Math.cos(a)*w*r,y+Math.sin(a)*d*r,.38]
    });
    this.face(rim,'dark');
    for(let i=0;i<Math.min(13,Math.ceil((w+d)/6));i++){
      const u=x+w*(hs(i,5,seed)-.5),v=y+d*(hs(i,6,seed)-.5),s=1.7+hs(i,7,seed)*size*.1;
      const base=[[-.65,-.32],[.39,-.5],[.6,.34],[-.38,.43]].map(([a,b])=>[u+a*s,v+b*s,0]);
      for(let j=0;j<4;j++)this.face([base[j],base[(j+1)%4],[u-.1*s,v,s*.8]],i%3?'rock':'stone')
    }
    for(const side of [-1,1]){
      const end=[x+side*size*.36,y-size*.29,limit*(side<0?.65:.38)];
      this.beam([end[0],end[1],0],end,2.2,'dark');
      this.beam(end,[x-side*size*.23,y+size*.3,1.25],2.3,'dark')
    }
  }
  fallenRoof({x,y},size,limit,roof){
    const h=Math.min(limit*.4,size*.24),a=x-size*.37,v=y+size*.25;
    const u=[a,v,1.4],r=[x+size*.09,v,1.4],p=[x+size*.09,y-size*.1,h],q=[a,y-size*.1,h];
    this.face([u,r,p,q],roof.mat);
    Object.assign(this.out.at(-1),{cls:'roof',rf:roof.rf});
    for(const [a,b] of [[u,r],[u,q],[r,p]])this.beam(a,b,1.5,'timber')
  }
}
