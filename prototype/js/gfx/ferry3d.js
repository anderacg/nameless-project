'use strict';

// The deck is at local height zero. A landing starts on shore and points out along +X.
class FerryModel3D extends TimberModel3D{
  static piles=[[4,-3.6],[4,3.6],[9,-3.6],[9,3.6]];
  static corners=[[1,-4],[1,4],[12,-4],[12,4]];
  landing(){
    const [dark,oak,gold,light]=this.wood;
    for(const z of [-3.5,3.5])this.box(5,-1.45,z,10,.86,.95,dark);
    for(let i=0;i<5;i++)this.box(1+i*2,-.62,0,1.91,.62,8.5,[gold,oak,gold,light,gold][i]);
    for(const [x,z] of FerryModel3D.piles){
      const top=x===9&&Math.sign(z)===(this.v?1:-1)?FERRY_ART.tie+.5:1;
      this.lathe(x,-7,z,[[0,.55],[7+top,.67]],[dark,oak,gold,oak],6);
      this.lathe(x,top,z,[[0,.68],[.18,.61]],[light],6);
      this.lathe(x,top-.87,z,[[0,.72],[.55,.72]],[top>1?0xd5b373:this.iron],6)
    }
  }
  raft(){
    const [dark,oak,gold,light]=this.wood;
    for(let i=-2;i<=2;i++){
      const ring=x=>Array.from({length:8},(_,j)=>{
        const a=(j+.5)*Math.PI/4;
        return [x,-1.24+Math.sin(a),2*i+Math.cos(a)]
      });
      const a=ring(-6.5+.19*(i&1)),b=ring(6.5-.13*((i+1)&1));
      this.belt(a,b,[i&1?oak:gold]);this.face(light,a);this.face(light,b.reverse())
    }
    for(const x of [-4.6,4.6]){
      this.box(x,-.48,0,1.06,.47,9.6,dark);
      for(const z of [-4,4])this.box(x,-.57,z,1.22,.76,.52,0xdabe81)
    }
    for(let i=-2;i<=2;i++)this.box(i*1.59,-.39,0,1.52,.39,8.6,i%2?gold:oak);
    for(const x of [-4.6,0,4.6])this.box(x,-.25,-3.6,.63,2.48,.63,dark);
    this.box(0,1.94,-3.6,10.8,.55,.72,light);
    this.box(0,2.4,-3.6,.65,1.55,.63,oak);
    this.box(0,3.58,-3.6,1.65,1.22,1.05,this.iron);
    this.box(0,3.92,-3.6,.63,.55,1.18,light);
    if(this.v){
      this.lathe(2.42,0,2.5,[[0,1.04],[1.33,1.33],[2.69,1.06]],[gold,oak,dark,oak],8);
      for(const y of [.42,1.9])this.lathe(2.42,y,2.5,[[0,1.31],[.35,1.31]],[this.iron],8)
    }else{
      this.box(2.34,0,2.51,2.76,2.4,2.72,light);
      for(const x of [1.31,3.36])this.box(x,0,2.51,.4,2.57,2.91,dark);
      this.beam([1.3,.23,3.9],[3.36,2.27,3.9],.31,oak)
    }
  }
}

// One visible raft per route. The router owns travel, including which shore is the destination.
class Ferry3D{
  constructor(c){
    const [x,z]=wayCentre(c.i),[X,Z]=wayCentre(c.j);
    this.c=c;this.x=x;this.z=z;this.X=X;this.Z=Z;
    this.len=Math.hypot(X-x,Z-z);this.dx=(X-x)/this.len;this.dz=(Z-z)/this.len;
    this.angle=Math.atan2(-this.dz,this.dx);
    this.key='raft:'+Number(hs(2,c.i,c.i*5+12)>=.5);
    this.far=false
  }
  visible(b){
    return Math.max(this.x,this.X)>=b.x-8&&Math.min(this.x,this.X)<=b.x+b.w+8&&
      Math.max(this.z,this.Z)>=b.y-8&&Math.min(this.z,this.Z)<=b.y+b.h+8
  }
  rider(o){
    const r=ROUTES.get(o),to=r?.path?.ferry;
    if(to==null||r.done||r.v!==WAYV||to!==this.c.i&&to!==this.c.j)return null;
    const x=o.x-this.x,z=o.y-this.z,u=x*this.dx+z*this.dz;
    if(u<0||u>this.len||Math.abs(x*this.dz-z*this.dx)>FERRY_ART.raft[1]/2)return null;
    if(o!==P&&!inSight(o.x,o.y))return null;
    this.far=to===this.c.j;
    return u
  }
  position(near){
    const u=this.rider(P);
    if(u!=null)return u;
    near.length=0;
    WORLD_LOD.grid?.box(Math.min(this.x,this.X),Math.min(this.z,this.Z),Math.max(this.x,this.X),Math.max(this.z,this.Z),near);
    for(const o of near){
      const v=this.rider(o);
      if(v!=null)return v
    }
    return this.far?this.len:0
  }
  landing(h,side){
    const dx=side*this.dx,dz=side*this.dz,x0=side>0?this.x:this.X,z0=side>0?this.z:this.Z;
    const len=FERRY_ART.len,limit=(this.len-FERRY_ART.raft[0])/2;
    let bank=0;
    while(bank<TILE&&!drawnWet(x0+bank*dx,z0+bank*dz))bank++;
    const tip=Math.min(limit,bank+len-3),x=x0+(tip-len)*dx,z=z0+(tip-len)*dz;
    const y=liftAt(x,z)+.28;
    h.add(side>0?'landing:0':'landing:1',x,y,z,1,this.angle+(side<0?Math.PI:0));
    h.decks.push({x,y,z,dx,dz,len,half:4.25,posts:FerryModel3D.piles});
    return {tip,y}
  }
  cable(h,a,A,b,B){
    const {x,z,dx,dz}=this,n=Math.ceil((b-a)/18),sag=Math.min(FERRY_ART.sag,(b-a)*.022);
    let u=a,y=A;
    for(let i=1;i<=n;i++){
      const t=i/n,v=a+t*(b-a),Y=A+t*(B-A)-4*sag*t*(1-t);
      h.rope(x+dx*u+dz*3.6,y,z+dz*u-dx*3.6,x+dx*v+dz*3.6,Y,z+dz*v-dx*3.6,.39);
      u=v;y=Y
    }
  }
  show(h,at){
    const a=this.landing(h,1),b=this.landing(h,-1),[len,width]=FERRY_ART.raft;
    const u=clamp(at,a.tip+len/2,this.len-b.tip-len/2);
    const {dx,dz}=this,x=this.x+u*dx,z=this.z+u*dz;
    const y=up3(x,z)+1.37+.13*Math.sin(h.time*1.6+this.c.i);
    h.add(this.key,x,y,z,1,this.angle);
    h.decks.push({x:x-dx*len/2,y,z:z-dz*len/2,dx,dz,len,half:width/2,posts:FerryModel3D.corners});
    this.cable(h,a.tip-1,a.y+FERRY_ART.tie,u,y+4.2);
    this.cable(h,u,y+4.2,this.len-b.tip+1,b.y+FERRY_ART.tie)
  }
}

class Ferries3D{
  constructor(){this.near=[]}
  draw(h,bounds){
    if(this.crossings!==WM.crossings){
      this.crossings=WM.crossings;
      this.routes=this.crossings.filter(c=>c.kind==='ferry').map(c=>new Ferry3D(c))
    }
    for(const f of this.routes)if(f.visible(bounds))f.show(h,f.position(this.near))
  }
}
