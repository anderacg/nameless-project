'use strict';

// A holding's arena on a plot of its own (the owner, 2027-01-02: "Make sure the arena has its own building or atleast make the castle
// that has arena big enough"; world/lots.js ARENA_YARD; ui/town.js Lists), the street at +y, in plot px as Shop3D: a round of raked
// sand as wide as the ring a bout is fought in (gfx/tourney.js: 448 field px, 75 of the map's), boarded, with the lord's hangings on
// the boards; rows of benches rising all round it, stairs up between them; the lord's box at the far side under an awning; an outer
// wall with piers, and a gate between two towers, its way in straight to the sand. Each culture's own: arcades of stone, the
// dwarves' squared and battlemented, the orcs' stakes, the elves' pale points; a town's of timber. Two plots, the second where
// the first finds no room. The engine's own of it, for the 2D view: engine/buildmodels.js.
class Lists3D extends DrillGround3D{
  // (half: px from the middle to the plot's edge; ring: the sand's radius; rows: of seats, deep px each, rise px each; out: the outer
  //  wall's radius; sides: how many it is round)
  static plans={
    arena:{half:64,ring:38,rows:4,deep:4.1,rise:3.3,out:58,sides:28},
    arenaring:{half:48,ring:27,rows:3,deep:3.9,rise:3.2,out:42.5,sides:24}
  };
  // (pass: px its way in is open to each side: 18 px clear between its towers' plinths, four of the march's cells of 4; board: px the boards stand)
  static pass=10;
  static board=5.2;
  static plan(l){return this.plans[l.type]||this.plans.arenaring}
  // (nobody drills here; its gate, where you come in off the street)
  static drills(){return []}
  static door(l){
    const P=this.plan(l),q=this.placer(l)('gate',0,P.half-1.5,0,1);
    return {x:q.x,y:q.y,nx:Math.round(Math.cos(q.dir)),ny:Math.round(Math.sin(q.dir))}
  }
  // Where a bout is fought (battle/arenabout.js): the sand, in at the gate, a mark at each end of it, the champion waiting below the box.
  static bout(l){
    const P=this.plan(l),at=this.placer(l),q=(x,y)=>at('bout',x,y,0,1),m=P.ring*.38;
    return {...q(0,0),r:P.ring,way:[q(0,P.ring+4)],marks:[q(0,m),q(0,-m)],wait:q(0,5-P.ring)}
  }
  // The places on its benches, each {x, y, z: px over its floor, dir: to the sand, lord: in the box}: none on the stairs, by the way
  // in or behind the lord's box (gfx/crowd3d.js).
  static room=2.9;
  static places(l){
    const P=this.plan(l),at=this.placer(l),n=P.sides,w=P.half>50?11:8,out=[];
    const put=(x,y,z,lord)=>{const d=Math.hypot(x,y);out.push({...at('seat',x,y,-x/d,-y/d),z,lord})};
    for(let i=0;i<n;i++)for(let k=0;k<P.rows;k++){
      const r=P.ring+1.3+P.deep*(k+.62),z=this.board+.5+P.rise*k,part=i&&i%4===0?.66:1,a=Math.PI/2+(i-.5)*2*Math.PI/n,b=a+2*Math.PI/n;
      const A=[r*Math.cos(a),r*Math.sin(a)],E=[r*Math.cos(b),r*Math.sin(b)],m=Math.floor(Math.hypot(E[0]-A[0],E[1]-A[1])*part/this.room);
      for(let j=0;j<m;j++){
        const u=(j+.5)/m*part,x=A[0]+(E[0]-A[0])*u,y=A[1]+(E[1]-A[1])*u;
        if(y>0?Math.abs(x)>this.pass+2.2:Math.abs(x)>w+2.4)put(x,y,z)
      }
    }
    for(const x of [0,-5,5])put(x,-P.ring-P.deep*P.rows+4.2,this.board+P.rise*(P.rows-1)+2.8,true);
    return out
  }
  constructor(t,l,live){
    super(t,l,live);
    const c=holdingCulture(t);
    this.kind=c==='ashgor'?'stake':c==='sylvan'?'elf':c==='karn'?'karn':t.kind==='town'?'timber':'stone'
  }
  lay(l){
    const P=this.plan=Lists3D.plan(l),n=P.sides;
    Object.assign(this.colors,{sand:0xcaa873,bone:0xe8e0c8,arch:0x3a3034,path:0xa98e68});
    this.at=(i,r,z)=>{const a=Math.PI/2+(i-.5)*2*Math.PI/n;return [r*Math.cos(a),r*Math.sin(a),z]};
    this.top=Lists3D.board+P.rise*P.rows+6;
    this.floor(P);
    this.stands(P);
    this.wall(P);
    this.gate(P);
    this.lordsBox(P);
    this.pennants(P)
  }
  *buildSteps(V,l){
    this.lay(l);
    return yield* this.finish(V,l,[Lists3D.pass-.2,this.plan.half-1,9])
  }
  paint(f,u,v){
    if(f.mat==='arch'){const k=.55+.011*v+.1*hs(Math.floor(u/2),Math.floor(v/2),this.seed),c=this.colors.arch;return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255].map(x=>Math.min(255,x))}
    if(f.mat!=='sand')return Barracks3D.prototype.paint.call(this,f,u,v);
    const r=this.plan.ring,x=u/2-r,y=v/2-r,d=Math.hypot(x,y),grain=hs(u,v,this.seed),scuff=YardSoil.smooth(.5,.7,YardSoil.noise(x,y,5,this.seed))*YardSoil.smooth(r*.75,r*.3,d);
    const k=.9+.13*grain-(Math.floor(d+1.2*Math.sin(Math.atan2(y,x)*5))%5<1?.08:0)-.12*scuff-(d>r-2?.14:0),c=this.colors.sand;
    return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255].map(q=>Math.min(255,q))
  }
  // A face of the round, cut away where the way in runs through it.
  ringFace(Q,mat){
    const w=Lists3D.pass;
    if(!Q.some(p=>p[1]>0&&Math.abs(p[0])<w)){this.face(Q,mat);return}
    for(const s of [-1,1]){
      const out=[];
      for(let i=0;i<Q.length;i++){
        const a=Q[i],b=Q[(i+1)%Q.length],da=s*a[0]-w,db=s*b[0]-w;
        if(da>=0)out.push(a);
        if(da*db<0){const k=da/(da-db);out.push(a.map((q,j)=>q+(b[j]-q)*k))}
      }
      if(out.length>2)this.face(out,mat)
    }
  }
  // A block of the round: sides i0 to i1, from radius r0 to r1, z0 to z1; ends: its ends closed.
  slab(i0,i1,r0,r1,z0,z1,mat,ends,top=mat){
    const A=(i,r,z)=>this.at(i,r,z);
    this.ringFace([A(i0,r0,z1),A(i1,r0,z1),A(i1,r1,z1),A(i0,r1,z1)],top);
    this.ringFace([A(i0,r0,z0),A(i1,r0,z0),A(i1,r0,z1),A(i0,r0,z1)],mat);
    this.ringFace([A(i0,r1,z0),A(i1,r1,z0),A(i1,r1,z1),A(i0,r1,z1)],mat);
    if(ends)for(const i of [i0,i1])this.ringFace([A(i,r0,z0),A(i,r1,z0),A(i,r1,z1),A(i,r0,z1)],mat)
  }
  floor(P){
    const w=Lists3D.pass;
    this.face(Array.from({length:P.sides},(_,i)=>this.at(i,P.ring,.15)),'sand');
    this.face([[-w,P.ring-2,.18],[w,P.ring-2,.18],[w,P.half-1,.18],[-w,P.half-1,.18]],'path')
  }
  // The boards round the sand with the lord's hangings; the rows of benches, the stairs between them, and the ends by the way in.
  stands(P){
    const n=P.sides,b=Lists3D.board,w=Lists3D.pass,A=(i,r,z)=>this.at(i,r,z),step=this.kind==='timber'||this.kind==='stake'?'beam':'stone';
    const r0=P.ring+1.3,z=k=>b-1+P.rise*k,R=k=>r0+P.deep*k,N=P.rows;
    for(let i=0;i<n;i++){
      this.slab(i,i+1,P.ring,r0,.1,b,'oak',false,'cut');
      if(i%2&&i>1&&i<n-1){
        const p=A(i,P.ring-.25,0),e=A(i+1,P.ring-.25,0),q=(u,h)=>[p[0]+(e[0]-p[0])*u,p[1]+(e[1]-p[1])*u,h];
        this.face([q(.25,b-.2),q(.75,b-.2),q(.75,1.9),q(.5,1.1),q(.25,1.9)],i%4===1?'cloth':'white')
      }
      const stair=i&&i%4===0;
      for(let k=0;k<N;k++){
        this.ringFace([A(i,R(k),z(k)),A(i+1,R(k),z(k)),A(i+1,R(k+1),z(k)),A(i,R(k+1),z(k))],step);
        if(k)this.ringFace([A(i,R(k),z(k-1)),A(i+1,R(k),z(k-1)),A(i+1,R(k),z(k)),A(i,R(k),z(k))],step);
        this.slab(i,stair?i+.68:i+1,R(k)+P.deep*.45,R(k)+P.deep*.86,z(k)+1,z(k)+1.5,'oak',stair,'cut');
        if(stair)this.slab(i+.7,i+.98,R(k)+P.deep*.5,R(k+1),z(k),z(k)+P.rise/2,'base',true)
      }
      const back=R(N);
      this.ringFace([A(i,back,z(N-1)),A(i+1,back,z(N-1)),A(i+1,P.out-1.2,z(N-1)),A(i,P.out-1.2,z(N-1))],step)
    }
    for(const s of [-1,1]){
      const y=r=>Math.sqrt(r*r-w*w),E=[[s*w,y(P.ring),0],[s*w,y(P.ring),b],[s*w,y(r0),b]];
      for(let k=0;k<N;k++)E.push([s*w,y(R(k)),z(k)],[s*w,y(R(k+1)),z(k)]);
      E.push([s*w,y(P.out-1.2),z(N-1)],[s*w,y(P.out-1.2),0]);
      this.face(E,this.kind==='timber'||this.kind==='stake'?'oak':'stone')
    }
  }
  // The outer wall, a bay a side: its piers, its course, and its culture's own face and top.
  wall(P){
    const n=P.sides,H=this.top,o=P.out,A=(i,r,z)=>this.at(i,r,z),K=this.kind,rough=K==='timber'||K==='stake';
    for(let i=1;i<n;i++){
      const gate=i===1||i===n-1;// (a bay that runs into the way in: a gate tower stands over it, nothing of it in the way)
      const on=(u,z,d=.16)=>{const p=A(i,o,0),q=A(i+1,o,0),k=1+d/o;return [(p[0]+(q[0]-p[0])*u)*k,(p[1]+(q[1]-p[1])*u)*k,z]};
      if(K==='stake'){
        const top=u=>H-1+2.4*hs(i,Math.round(u*6),this.seed);
        for(let j=0;j<5;j++){
          const u=j/5,v=(j+1)/5,m=(u+v)/2,h=top(u);
          if(gate&&Math.min(Math.abs(on(u,0)[0]),Math.abs(on(v,0)[0]))<Lists3D.pass)continue;
          for(const d of [0,-1.2])this.face([on(u,0,d),on(v,0,d),on(v,h-2,d),on(m,h+1,d),on(u,h-2,d)],j%2?'oak':'beam')
        }
        if(!gate)for(const h of [5,H-5])this.beam(on(0,h,.3),on(1,h,.3),.8,'leather' in this.colors?'leather':'cut');
        if(i%3===1)this.beam(on(.5,H-5,.4),on(.5,H+1,4),.7,'bone')
      }else{
        this.slab(i,i+1,o-1.2,o,0,H,rough?'oak':'stone',false);
        this.slab(i,i+1,o-1.7,o+.7,H,H+1,K==='timber'?'beam':'base',false,K==='timber'?'cut':'base');
        this.slab(i,i+1,o-.2,o+.45,H*.62,H*.62+.8,rough?'beam':'base',false);
        if(gate);// (its face is behind the tower)
        else if(K==='timber'){
          this.beam(on(.1,1,.3),on(.9,H*.6,.3),.7,'beam');this.beam(on(.9,1,.3),on(.1,H*.6,.3),.7,'beam')
        }else if(K==='karn'){
          const a=[[.26,0],[.74,0],[.74,H*.5],[.26,H*.5]];
          this.face(a.map(([u,z])=>on(u,z)),'arch');
          this.beam(on(.2,H*.5,.3),on(.8,H*.5,.3),1.1,'base');
          for(const u of [.23,.77])this.beam(on(u,0,.3),on(u,H*.5,.3),.9,'base')
        }else{
          const tip=K==='elf'?.5:0,h0=H*.34,r=.25,arc=Array.from({length:7},(_,j)=>{const a=j*Math.PI/6;return [.5+r*Math.cos(a),h0+(H*.2)*Math.sin(a)+(j===3?tip*3:0)]});
          this.face([[.75,0],...arc,[.25,0]].map(([u,z])=>on(u,z)),'arch');
          for(let j=0;j<6;j++)this.beam(on(...arc[j],.3),on(...arc[j+1],.3),.85,'base');
          for(const u of [.25,.75])this.beam(on(u,0,.3),on(u,h0,.3),.85,'base')
        }
        // (over the course: a slit a bay, or battlements)
        if(!rough&&!gate)this.face([[.45,H*.72],[.55,H*.72],[.55,H*.9],[.45,H*.9]].map(([u,z])=>on(u,z)),'arch');
        if(K==='karn')this.slab(i+.2,i+.8,o-1.4,o+.3,H+1,H+3.4,'stone',true)
      }
      if(K!=='stake')this.slab(i-.085,i+.085,o-.3,o+1.2,0,H+(K==='karn'?0:1.8),rough?'beam':'base',true);
      if(K==='elf'&&i%2)this.needle(...A(i,o+.4,H+1.6))
    }
  }
  // Two towers at the way in, a beam or an arch across between them, the lord's banner over it.
  gate(P){
    const w=Lists3D.pass,H=this.top+4,K=this.kind,rough=K==='timber'||K==='stake',y1=P.half-2.2,y0=y1-9,x1=w+8.5,wall=rough?'oak':'stone',trim=rough?'beam':'base';
    for(const s of [-1,1]){
      const a=Math.min(s*w,s*x1),b=Math.max(s*w,s*x1),mid=(a+b)/2;
      this.box(a,b,y0,y1,0,H,wall);
      this.box(a-.5,b+.5,y0-.5,y1+.5,0,1.4,trim);
      this.box(a-.4,b+.4,y0-.4,y1+.4,H-.9,H+.3,trim);
      for(const x of [a,b])for(const y of [y0,y1])this.box(x-.6,x+.6,y-.6,y+.6,1.4,H-.9,trim);
      this.box(mid-.7,mid+.7,y1+.02,y1+.14,H*.55,H*.55+4,'arch');
      this.box(mid-1.3,mid+1.3,y1,y1+.5,H*.55-.6,H*.55,trim);
      if(K==='karn'||K==='stone'&&this.tier===2)for(const x of [a+.9,mid,b-.9])for(const y of [y0+.9,y1-.9])this.box(x-.9,x+.9,y-.9,y+.9,H+.3,H+2.6,'stone');
      else if(K==='stake')for(const x of [a,mid,b])this.beam([x,y1,H],[x+s*.6,y1+1.2,H+5],.9,'bone');
      else{
        const h=K==='elf'?11:7,c=[mid,(y0+y1)/2,H+.3+h],e=[[a-1.2,y0-1.2],[b+1.2,y0-1.2],[b+1.2,y1+1.2],[a-1.2,y1+1.2]].map(q=>[...q,H+.3]);
        for(let i=0;i<4;i++)this.face([e[i],e[(i+1)%4],c],'roof');
        this.face(e,'beam');
        if(this.elf)this.needle(c[0],c[1],c[2]-.4);else this.turned(c[0],c[1],[[c[2]-.5,.5],[c[2]+.5,.6],[c[2]+1.4,.1]],'brass',6)
      }
      this.banner(mid,y1+.75,H*.53,4.6,6.6)
    }
    // (the lintel: over a tall man's spear)
    const z=14.5;
    this.box(-w,w,y1-5,y1-1.6,z,H-3,wall);
    this.box(-w,w,y1-5.4,y1-1.2,z-.9,z,trim);
    this.box(-w-.2,w+.2,y1-5.5,y1-1.1,H-3,H-2.1,trim);
    for(const s of [-1,1])this.beam([s*w,y1-1.5,z-4],[s*(w-3.2),y1-1.5,z-.6],.8,trim);
    this.banner(0,y1-1.3,H-3.4,5,5.6)
  }
  // The lord's box at the far side: a floor over the lower rows, his chair and two more, a striped awning on four posts.
  lordsBox(P){
    const y1=-P.ring-1.6,y0=y1-P.deep*P.rows+1,z=Lists3D.board+P.rise*(P.rows-1)+.4,w=P.half>50?11:8,H=z+10.5;
    this.box(-w,w,y0,y1,.3,z,'oak');
    this.box(-w-.3,w+.3,y0-.3,y1+.3,z,z+.5,'cut');
    for(const x of [-w+.5,w-.5]){
      for(const y of [y0+.5,y1-.4])this.box(x-.4,x+.4,y-.4,y+.4,z,H,'beam');
      this.box(x-.25,x+.25,y0,y1,z+3,z+3.5,'cut')
    }
    this.box(-w,w,y1-.5,y1-.1,z+2.9,z+3.5,'cut');
    for(let x=-w+2;x<w-1;x+=2)this.box(x-.2,x+.2,y1-.45,y1-.15,z+.5,z+2.9,'beam');
    this.banner(0,y1+.3,z-.4,6,7.4);
    for(const [x,h] of [[0,7.5],[-5,5],[5,5]]){
      this.box(x-1.4,x+1.4,y0+3.4,y0+6,z+.5,z+2.4,x?'oak':'cloth');
      this.box(x-1.4,x+1.4,y0+3,y0+3.6,z+.5,z+h,x?'beam':'brass')
    }
    const m=8,ym=(y0+y1)/2;
    for(let i=0;i<m;i++){
      const a=-w-1+(2*w+2)*i/m,b=-w-1+(2*w+2)*(i+1)/m,c=i%2?'white':'cloth';
      this.face([[a,y0-1,H-.6],[b,y0-1,H-.6],[b,ym,H+3],[a,ym,H+3]],c);
      this.face([[a,y1+1.2,H-.6],[b,y1+1.2,H-.6],[b,ym,H+3],[a,ym,H+3]],c);
      this.face([[a,y1+1.2,H-.6],[b,y1+1.2,H-.6],[b,y1+1.2,H-1.6],[(a+b)/2,y1+1.2,H-2.4],[a,y1+1.2,H-1.6]],c)
    }
    for(const x of [-w-1,w+1])this.face([[x,y0-1,H-.6],[x,y1+1.2,H-.6],[x,ym,H+3]],'cloth')
  }
  // The holding's colours on poles round the top of the wall.
  pennants(P){
    const n=P.sides;
    for(const i of [n/8,n*3/8,n*5/8,n*7/8].map(Math.round)){
      const [x,y]=this.at(i,P.out-.4,0),h=this.top;
      this.turned(x,y,[[h-2,.45],[h+11,.28]],'beam',6);
      this.turned(x,y,[[h+11,.45],[h+11.5,.55],[h+12.2,.1]],'brass',6);
      this.banner(x,y+.4,h+10.4,4.4,6.2);
      this.banner(x,y-.4,h+10.4,4.4,6.2,-1)
    }
  }
}
