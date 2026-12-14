'use strict';

// Static scenery shares a single draw per chunk or room. Coordinates are scene pixels at the prop's foot.
class PropBatch3D{
  constructor(){this.pos=[];this.col=[];this.idx=[];this.tint=new THREE.Color()}
  face(rgb,P){
    const i=this.pos.length/3,c=this.tint.setHex(rgb);
    for(const p of P){this.pos.push(...p);this.col.push(c.r,c.g,c.b)}
    for(let j=2;j<P.length;j++)this.idx.push(i,i+j-1,i+j)
  }
  belt(A,B,colors){
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      this.face(colors[i%colors.length],[A[i],A[j],B[j],B[i]])
    }
  }
  rock(x,y,up,w,h){
    const base=[],rim=[],top=[],phase=hs(x,y,32)*Math.PI;
    for(let i=0;i<7;i++){
      const a=phase+i*Math.PI*2/7,r=w*(.41+.12*hs(x,y,33+i)),u=r*Math.cos(a),v=r*Math.sin(a)*.85;
      base.push([x+u,up-h*.19,2*y+v]);
      rim.push([x+u*.96,up+h*(.32+.28*hs(x,y,43+i)),2*y+v*.96]);
      top.push([x+u*.57-w*.08,up+h*(.91-.16*u/w),2*y+v*.54])
    }
    this.belt(base,rim,[0x615e58,0x514e49,0x686661]);
    this.belt(rim,top,[0x847f76,0x989389,0x777674,0x787771]);
    this.face(0xada99c,top)
  }
  log(x,y,up,n,v,scale){
    const slope=[0,.2,-.2,.36,-.36,0,.1,-.1][v%8]*2,r=(4+(v&1))*scale/2;
    const ring=(s,k)=>Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4,z=r*k*Math.cos(a);
      return [x+s-slope*z,up+r*(.84+k*Math.sin(a)),2*y+s*slope+z]
    });
    const l=n*scale/2;
    this.belt(ring(-l,1),ring(l,1),[0x815233,0x996744,0x72452d,0x563922,0x422c1e,0x35281e,0x463223,0x66422a]);
    for(const e of [-1,1]){
      const end=ring(l*e,1),cut=ring(l*e,.76),heart=ring(l*e,.37);
      this.belt(end,cut,[0x53361f]);this.belt(cut,heart,[0xc49356]);this.face(0x956437,heart)
    }
  }
  chest(x,y){
    const wood=[0x4b2e1d,0x915126,0x72401e,0xac6830,0x54331f,0xb5763b,0x955026,0x663617,0x61341e],iron=[0x383437];
    const profile=(u,k)=>[[-4,0],[4,0],[4,2],[4,4],[4,5],[4,6],[2.5,8],[0,8.6],[-2.5,8],[-4,6]].map(([v,z])=>[x+u,z*k,2*y+v*k]);
    const a=profile(-7,1),b=profile(7,1);
    this.belt(a,b,wood);this.face(0x70401f,a.slice().reverse());this.face(0x824727,b);
    for(const u of [-5,5]){
      const l=profile(u-.72,1.055),r=profile(u+.72,1.055);
      this.belt(l,r,iron);this.face(iron[0],l.slice().reverse());this.face(iron[0],r)
    }
    const box=(u,w,z,h,d,c)=>{
      const row=f=>[[x+u-w,f,2*y-4-d],[x+u+w,f,2*y-4-d],[x+u+w,f,2*y+4+d],[x+u-w,f,2*y+4+d]];
      this.belt(row(z),row(z+h),[c]);this.face(c,row(z+h))
    };
    box(0,7.1,0,.8,.12,iron[0]);box(0,7.13,4.2,.85,.15,0xd29844);
    this.face(0xffcd58,[[x-1.15,3.1,2*y+4.3],[x+1.15,3.1,2*y+4.3],[x+1.15,6,2*y+4.3],[x-1.15,6,2*y+4.3]]);
    this.face(iron[0],[[x-.3,3.7,2*y+4.4],[x+.3,3.7,2*y+4.4],[x+.3,4.8,2*y+4.4],[x-.3,4.8,2*y+4.4]])
  }
  mesh(V,U){
    if(!this.idx.length)return null;
    const T=THREE,g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
    g.setIndex(this.idx);g.computeVertexNormals();
    const m=new T.Mesh(g,V.veiled(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),U));
    m.castShadow=m.receiveShadow=true;return m
  }
}
