'use strict';

// Rural props share the yard's timber palette and instance buffers.
class CountryModel3D extends TimberModel3D{
  static types=new Set(['haystack','stook','woodpile','logs','stump','post','rail']);
  straw(x,z,k,bundle){
    const n=bundle?8:13,v=this.v;
    const gold=[0xe4ae4d,0xd69b39,0xf0c864,0xbd802f],pale=[0xffdb7a,0xeab74b,0xf9cc5f];
    const rows=bundle?[[0,2.7],[1,2.6],[5.4,1.12],[7.5,2.1],[8,1.5]]:
      [[0,4.6],[1,5.5],[4.1,5],[4.3,5.3],[6.4,4.6],[8.6+v*.45,2.6],[9.5+v*.45,.8]];
    let prev;
    for(const [j,[h,r]] of rows.entries()){
      const ring=Array.from({length:n},(_,i)=>{
        const a=-Math.PI*2*i/n,R=r*(.91+.15*hs(i,v,42));
        const y=h+(j?hs(i,v+j,43)*(bundle&&j===4?1.4:.42):0);
        return [x+k*(R*Math.cos(a)+(v-1)*h*.05),k*y,z+k*R*Math.sin(a)]
      });
      if(prev){
        this.belt(prev,ring,j===1?[0x956028,0xae722a]:j>=rows.length-2?pale:gold);
        if(j===2||j===4||j===5)for(let i=0;i<n;i++){
          const l=(i+1)%n;
          const edge=(row,t)=>row[i].map((p,d)=>p+(row[l][d]-p)*t+(d===1?0:(p-(d?z:x))*.013));
          this.face(i%3?pale[i%3]:0xb67928,[edge(prev,.23),edge(prev,.35),edge(ring,.58)])
        }
      }
      prev=ring
    }
    this.face(0xe7ad45,prev);
    const h=bundle?5:3.6,r=bundle?1.4:5.32;
    this.lathe(x+k*(v-1)*h*.05,h*k,z,[[0,r*k],[.48*k,r*k]],[0x835127,0x985d2b],n)
  }
  stook(){this.straw(0,0,1,true)}
  haystack(){
    this.straw(-.9,0,1,false);
    this.box(-.9+(this.v-1)*.5,9,0,.55,1.8+this.v*.45,.55,this.wood[1]);
    this.straw(4.65,3.8,.63,true)
  }
  logs(){this.woodpile(true)}
  woodpile(stack=false){
    const [bark,dark,cut,light]=this.wood;
    for(let j=0;j<3;j++)for(let i=0;i<(stack?4-j%2:5-j);i++){
      const x=stack?(i-1.5+(j%2)*.5)*2:(i-2+j*.5)*2.08,y=stack?1.12+j*1.86:1+j*1.79,v=this.v;
      if(!stack&&j===2&&i<v)continue;
      const end=(z,r)=>Array.from({length:7},(_,l)=>{
        const a=(l+.2*i)*Math.PI*2/7;
        return [x+Math.cos(a)*r,y+Math.sin(a)*r*(stack?1.12:1),z]
      });
      const d=stack?2.67:3,a=-d-hs(i,j,v+5),b=d+hs(i,j,v+6);
      const A=end(a,1),B=end(b,1);
      this.belt(A,B,[bark,dark,bark,cut,dark,bark,dark]);
      for(const sign of [-1,1]){
        const outer=sign<0?A:B,inner=end((sign<0?a:b)+sign*.09,.76);
        if(sign<0)this.belt(inner,outer,[dark]);else this.belt(outer,inner,[dark]);
        this.face((i+j)%3?light:cut,sign<0?inner.reverse():inner)
      }
    }
    if(stack)return;
    for(const side of [-1,1])for(const z of [-2.1,2.1])
      this.beam([5.28*side,0,z],[5.67*side,3.8,z],.55,dark)
  }
  stump(){
    const [dark,bark,cut,light]=this.wood,v=this.v,h=3.3+v*.54;
    const ring=(y,r,root=0)=>Array.from({length:10},(_,i)=>{
      const a=-Math.PI*i/5,R=r*(.9+hs(v,i,54)*.2)+(i%2?0:root);
      return [R*Math.cos(a),y+(y>2?hs(i,v,55)*.4:0),R*Math.sin(a)]
    });
    const A=ring(-.45,2.65,1.8),B=ring(1.1,2.44,.45),C=ring(h,2.28),D=ring(h+.1,1.93),E=ring(h+.17,1.15);
    this.belt(A,B,[dark,bark,v===1?0x707235:dark]);this.belt(B,C,[bark,dark,bark]);
    this.belt(C,D,[cut]);this.belt(D,E,[light]);this.face(cut,E);
    for(let i=0;i<10;i++){
      const a=i*2.4+v,r=3.5+hs(i,v,47)*1.9,x=Math.cos(a)*r,z=Math.sin(a)*r;
      const b=[x,.34,z+.38],c=[x+.64,.04,z-.28];
      this.face(i%3?light:cut,[[x-.56,.04,z],b,c]);this.face(bark,[c,b,[x+.18,.05,z+.55]])
    }
    if(v===2){
      for(const i of [1,2,6]){
        const tip=[C[i][0]*.96,h+1.4+i*.16,C[i][2]*.96];
        this.face(bark,[C[i],C[i+1],tip]);this.face(cut,[D[i+1],D[i],tip])
      }
    }else if(v===1)this.beam([1.3,1,0],[3.5,3,0],1.12,dark)
  }
  post(){
    const [dark,bark,oak,cut]=this.wood;
    const square=(y,r)=>[[-r,y,-r],[-r,y,r],[r,y,r],[r,y,-r]];
    const A=square(-.45,.46),B=square(3.76,.42),C=square(4,.32);
    this.belt(A,B,[dark,bark]);this.belt(B,C,[oak]);this.face(cut,C)
  }
  rail(){this.box(.5,-.21,0,1,.42,.32,this.wood[2])}
}

// Sample the ground at the shared posts. Each rail spans the slope between its ends.
class Fences3D{
  constructor(batch){this.batch=batch;this.posts=new Set()}
  begin(){this.posts.clear()}
  post(x,y,z,k){
    const key=Math.round(x*32)+','+Math.round(z*32);
    if(this.posts.has(key))return;
    this.posts.add(key);
    const r=hs(x|0,z|0,47);
    this.batch.add('post:0',x,y,z,k,.15*r,k*(.93+.14*r),.76+.36*r)
  }
  run(x,z,X,Z,k,lift){
    const length=Math.hypot(X-x,Z-z);
    if(length<.01)return;
    const n=Math.max(1,Math.round(length/(8*k))),dx=(X-x)/n,dz=(Z-z)/n,l=length/n;
    let y=lift(x,z);
    this.post(x,y,z,k);
    for(let i=1;i<=n;i++){
      const u=x+dx*i,v=z+dz*i,h=lift(u,v),r=hs(u|0,v|0,46);
      this.post(u,h,v,k);
      for(const a of [1.26,2.95]){
        this.batch.matrix.set(dx,0,-dz*k/l,u-dx,h-y,k,0,y+a*k,dz,0,dx*k/l,v-dz,0,0,0,1);
        this.batch.put('rail:0',.67+.37*r)
      }
      y=h
    }
  }
  rect(x,z,X,Z,k,lift,gap=0){
    this.run(x,z,X,z,k,lift);this.run(x,z,x,Z,k,lift);this.run(X,z,X,Z,k,lift);
    if(!gap)this.run(x,Z,X,Z,k,lift);
    else{
      this.run(x,Z,(x+X-gap)/2,Z,k,lift);
      this.run((x+X+gap)/2,Z,X,Z,k,lift)
    }
  }
  static plan(p,point,k){
    const rails=[];
    for(let i=0;i<p.pts.length-1;i++){
      const [x,z]=p.pts[i],along=z===p.pts[i+1][1],at=t=>point(along?[t,z]:[x,t]);
      for(const [a,b] of PX.fenceRuns(p,i))rails.push([...at(a),...at(b),k*p.h/4])
    }
    return rails
  }
  town(S,lift){
    const t=TILE;
    for(const d of S.deco)if(d.k==='field')this.rect(d.x*t+1,d.y*t+1,(d.x+d.w)*t-1,(d.y+d.h)*t-1,1.2,lift);
    if(S.wall)return;
    const {W,H,lay}=S,at=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&lay.ring[z*W+x];
    for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(at(i,j)){
      const x=(i+.5)*t,z=(j+.5)*t,k=2;
      this.post(x,lift(x,z),z,k);
      if(at(i+1,j))this.run(x,z,x+t,z,k,lift);
      if(at(i,j+1))this.run(x,z,x,z+t,k,lift);
      else for(const d of [-1,1])if(!at(i+d,j)&&at(i+d,j+1))this.run(x,z,x+d*t,z+t,k,lift)
    }
  }
}
