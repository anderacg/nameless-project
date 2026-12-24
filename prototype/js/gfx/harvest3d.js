'use strict';

// Mineral outcrops go in the existing ground chunk's rock mesh.
class Ore3D{
  static collect(solids,X,Y,w,h){
    if(!DEP_AT)return;
    const x0=Math.max(0,Math.ceil((X-8)/TILE)),y0=Math.max(0,Math.ceil((Y-11)/TILE));
    for(let j=y0;j<MH&&j*TILE+11<Y+h;j++)for(let i=x0;i<MW&&i*TILE+8<X+w;i++){
      const id=DEP_AT[j*MW+i];
      if(id<0||OCC&&occAt(i,j))continue;
      const d=DEPOSITS[id],t=tAt(i,j);
      if(d?.kind==='ore'&&(t===T_HILL||t===T_MOUNT))solids.push({kind:'ore',x:i*TILE+8,y:j*TILE+11,d})
    }
  }
  static draw(batch,x,y,z,d,clim){
    const ore=parseInt(GOODS[d.g].col.slice(1),16),rock=clim==='desert'?[0x916b50,0xb38b64,0xd1a875]:[0x514d51,0x706968,0x968c81];
    const a=hs(x,z,61)*Math.PI,c=Math.cos(a),s=Math.sin(a);
    const point=(u,v,h)=>[x+c*u-s*v,y+h,z+s*u+c*v];
    for(let i=0;i<=d.rich*2;i++){
      const u=i?Math.ceil(i/2)*(i%2?-1:1)*1.68:0,v=hs(x,z,62+i)*1.8-.9;
      const r=i?.88+hs(x,z,70+i)*.62:1.96,h=r*(1+hs(x,z,80+i)*.9);
      const ring=(k,b)=>Array.from({length:5},(_,j)=>{
        const t=-j*Math.PI*.4+i;
        return point(u+r*k*Math.cos(t),v+r*k*Math.sin(t),b+Math.sin(t*2)*r*.17)
      });
      const A=ring(1,-.86),B=ring(.83,h*.36),C=ring(.77,h*.56),D=ring(.44,h);
      batch.belt(A,B,rock);batch.belt(B,C,[ore,ore,rock[1]]);
      batch.belt(C,D,[rock[1],rock[2],ore]);batch.face(i%2?rock[2]:ore,D)
    }
  }
}

class HarvestModel3D extends TimberModel3D{
  static types=new Set(['minecart','spoil','block','ledge','ladder']);
  static stone=[0x99928c,0x736e6b,0xafa99e,0x898683];
  rubble(x,y,z,r,h,i){
    const ring=(b,k)=>Array.from({length:5},(_,j)=>{
      const t=i-j*1.257,R=r*k*(.84+.26*hs(i,j,37));
      return [x+R*Math.cos(t),y+b+h*.1*Math.cos(t),z+R*Math.sin(t)]
    });
    const a=ring(0,1),b=ring(h,.48);
    this.belt(a,b,HarvestModel3D.stone);this.face(i%3?0xc2b6a5:0x938374,b)
  }
  spoil(){
    this.rubble(0,-.55,0,4.8,3.9,1);
    for(let i=0;i<7;i++){
      const a=i*2.4,r=.9+hs(i,this.v,13)*1.3;
      this.rubble(3.48*Math.cos(a),-.32,3.48*Math.sin(a),r,r*1.31,i)
    }
  }
  minecart(){
    const [dark,oak,plank]=this.wood;
    for(const side of [-1,1]){
      const ring=x=>Array.from({length:8},(_,i)=>[x,1.47+1.43*Math.cos(i*Math.PI/4),side*1.72+1.43*Math.sin(i*Math.PI/4)]);
      for(const sign of [-1,1]){
        const a=ring(sign*2.05),b=ring(sign*2.99);
        this.belt(a,b,[this.iron]);this.face(0x605757,sign>0?b:b.reverse());this.face(this.iron,sign<0?a:a.reverse());
        this.box(sign*3,1.1,side*1.72,.42,.74,.74,0x938478)
      }
    }
    const rim=(y,w,d)=>[[-w,y,-d],[-w,y,d],[w,y,d],[w,y,-d]];
    const a=rim(2.88,3.25,2.45),b=rim(5.69,4,3),c=rim(6,4.08,3.07);
    this.face(dark,a.slice().reverse());this.belt(a,b,[oak,plank,oak,plank]);this.belt(b,c,[this.iron]);this.face(0x534947,c);
    for(const i of [-1,1])for(const j of [-1,1])this.beam([i*2.76,2.83,j*2.46],[i*3.4,5.78,j*3],.39,this.iron);
    for(let i=0;i<5;i++)this.rubble((i%3-1)*2.22+(i>2?1:0),5.87,i>2?1:-.86,1.5,.7+hs(i,this.v,14)*1.45,i)
  }
  block(){
    const cut=.45+this.v*.38;
    const ring=(y,k)=>[[-3,-1.65],[-3,1.45],[-2.55,2],[3-cut,2],[3,2-cut],[3,-1.6],[2.46,-2],[-2.6,-2]].map(([x,z])=>[x*k,y,z*k]);
    const a=ring(0,1),b=ring(3.69,1),c=ring(4,.91);
    this.belt(a,b,[0x99928d,0xafa79d,0xaca498,0x837d72]);this.belt(b,c,[0xcfc7b9]);this.face(0xe4ddce,c);
    for(let j=-1;j<=1;j++)this.box(-1.2,4.01,j,.22,.08,.56,0x8a8076)
  }
  ledge(){
    const rim=(y,k,d)=>[[-2.06,-1.16],[-2,.6],[-1.2,1.35],[.68,1.15],[2,.8],[2.04,-1.22]].map(([x,z],i)=>{
      const chip=hs(i,this.v,17);
      return [x*k+chip*.48,y+(y>0?chip*.92:0),z*k+d+chip*.62]
    });
    const a=rim(-.7,1,0),b=rim(1.15,1,.3),c=rim(1.24,.86,-.28),d=rim(3.01,.62,-.56);
    this.belt(a,b,HarvestModel3D.stone);this.belt(b,c,[0xd1c6b7]);this.belt(c,d,HarvestModel3D.stone);
    this.face(0xe0dace,d);
    this.rubble(-1.43,-.41,1.35,1.23,1.22+this.v*.53,this.v)
  }
  ladder(){
    for(const x of [-1,1])this.beam([x,0,1.65],[x,4.9,-.46],.31,0x74462b);
    for(let i=1;i<=5;i++)this.box(0,i*.8,1.81-i*.345,2.36,.23,.32,0xd69b54)
  }
  static quarry(m,p){
    const {x,z,n,s,w,e}=p;
    const place=(name,u,v,k,angle,h,variant=0)=>{
      const X=x+u,Z=z+v;
      const warm=p.sand&&name!=='ladder',light=p.snow&&name==='ledge'?1.24:1;
      m.add(name+':'+variant,X,up3(X,Z),Z,k,angle,h,light*(warm?1.16:1),light,light*(warm?.65:1))
    };
    for(let i=0;i<4;i++){
      const t=i*4+2,r=hs(x+i,z,47),v=Math.floor(r*3);
      if(n)place('ledge',t,1.72,1,0,i===1&&p.ladder?1:.58+r*.72,v);
      if(s&&(i===0||i===3))place('ledge',t,14.22,.9,Math.PI,.2+r*.19,v);
      if(i===0&&n||i===3&&s)continue;
      if(w)place('ledge',1.56,t,1,Math.PI/2,.26+r*.49,v);
      if(e)place('ledge',14.44,t,1,-Math.PI/2,.82-r*.48,v)
    }
    if(p.ladder)place('ladder',6,3,.95,0,1);
    place('block',10,8,.68,.16,.65,1);
    if(hs(x,z,92)<.56)place('block',5.8,11,.51,-.27,.47,2)
  }
}
