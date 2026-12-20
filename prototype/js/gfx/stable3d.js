'use strict';

class Stable3D extends Shop3D{
  static coats=[0x9a5030,0xd4b894,0x643934,0x995b3d];
  paint(f,u,v){
    if(this.tier||f.mat!=='roof')return super.paint(f,u,v);
    const grain=hs(Math.floor(u/2),Math.floor(v/9),this.seed);
    const k=.76+.31*grain+.07*Math.sin(v);
    return [213*k,163*k,85*k,255]
  }
  build(V,l){
    const h=[10,13,14][this.tier];
    Object.assign(this.colors,{water:0x528d9a,coat:Stable3D.coats[(l.seed>>>0)%Stable3D.coats.length],mane:0x35252a,hay:0xc69240});
    this.stalls(h);
    this.roof(-14.54,14.54,h,this.tier?7.6:5.3);
    if(this.tier===1)this.loft(h);
    if(this.tier===2)this.vent(h);
    this.rear(h);this.sign(h);
    this.yard();
    this.horse();
    return this.finish(V,l,[-4.6,3.18,6.82])
  }
  stalls(h){
    const fort=this.tier===2,wall=fort?'stone':this.tier?'plaster':'oak';
    this.box(-13.39,13.39,-13.39,1.31,-.48,.33,'stone');
    this.box(-13,13,-13,-12.34,.33,h,wall);
    this.box(-12.75,12.75,-12.33,-12.2,.33,9,'dark');
    for(const s of [-1,1]){
      const x=12.87*s;
      this.box(x-.48,x+.48,-12.98,1,.33,h,wall);
      this.window(8.7*s,-13.05,4);
      for(const y of [-12.89,-6,1])this.box(x-.66,x+.66,y-.6,y+.6,.31,h,'beam');
      this.box(x-.66,x+.66,-13.52,1.6,1.65,2.4,'beam');
      const post=s*4.46;
      this.box(post-.44,post+.44,-12.28,1,.32,5.15,wall);
      this.box(post-.58,post+.58,.45,1.68,.25,h,fort?'stone':'beam');
      this.box(post-.8,post+.8,.21,1.86,.31,1.57,'base');
      for(const i of [-1,1])this.beam([post,1.07,6.56],[post+i*2.35,1.07,8.95],.57,'cut');
      const gate=s*8.68;
      this.box(gate-3.58,gate+3.58,1.04,1.61,.46,4.69,'oak');
      this.beam([gate-3.23*s,1.74,.96],[gate+3.23*s,1.74,4.27],.46,'cut');
      for(const z of [.67,4.29])this.box(gate-3.58,gate+3.58,1.57,1.91,z,z+.46,'beam');
      for(const z of [1.11,3.64])this.box(gate+s*2.64-.88,gate+s*2.64+.88,1.66,1.99,z,z+.38,'iron');
      this.box(gate-3.37,gate+3.37,-10.6,-1.84,.37,1.63,'straw')
    }
    this.box(-13.4,13.4,-13.5,1.56,8.95,h,wall);
    for(const y of [-13.67,1.34])this.box(-13.71,13.71,y,y+.56,8.65,9.56,'beam');
    this.box(-3.47,3.47,-11.72,1.24,.34,.46,'dirt');
    if(this.tier){
      for(const x of [-8.7,8.7]){
        this.box(x-2.86,x+2.86,1.49,1.74,9.81,h-.46,'dark');
        for(let i=-2;i<=2;i++)this.box(x+i-.27,x+i+.27,1.72,1.93,9.88,h-.32,'cut')
      }
    }
    if(fort)for(const x of [-8.7,0,8.7]){
      const point=(i,r)=>[x+r*Math.cos(Math.PI*i/6),6.47+r*.61*Math.sin(Math.PI*i/6)];
      for(const s of [-1,1])this.box(x+s*4-.53,x+s*4+.53,.7,2.09,5.98,6.64,'base');
      for(let j=0;j<6;j++)this.solid([point(j,3.63),point(j+1,3.63),point(j+1,4.32),point(j,4.32)],.8,2.02,'stone','base')
    }
  }
  rear(h){
    this.box(-3.88,3.88,-13.29,-12.94,.32,8.32,'dark');
    for(const s of [-1,1]){
      const x=s*1.78;
      this.box(x-1.68,x+1.68,-13.51,-13.2,.42,8.02,'oak');
      this.beam([x-s*1.52,-13.58,7.54],[x+s*1.52,-13.58,1.12],.53,'cut');
      for(const z of [1.12,7.04])this.box(x-1.66,x+1.66,-13.82,-13.51,z,z+.45,'beam');
      this.box(4*s-.39,4*s+.39,-13.6,-12.9,.3,h,'beam')
    }
    this.box(-4.62,4.62,-13.88,-13.26,7.93,8.59,'cut');
    if(this.tier)for(const x of [-9,0,9])this.box(x-2.25,x+2.25,-13.15,-12.95,10.16,h-.87,'dark')
  }
  // A hay door above the middle bay with a projecting hoist.
  loft(h){
    this.solid([[-4.45,h-.52],[4.45,h-.52],[4.45,h+2.47],[0,h+5.77],[-4.45,h+2.47]],-3.39,2.54,'plaster');
    this.box(-2.86,2.86,2.53,2.69,h-.25,h+3.92,'dark');
    this.box(-2.27,2.27,2.65,3.21,h,h+1.57,'straw');
    for(const s of [-1,1]){
      this.face([[0,3.53,h+6.18],[s*5.38,3.53,h+2.14],[s*5.38,-1.13,h+2.14],[0,-4.42,h+6.18]],'roof');
      this.beam([0,3.48,h+6.19],[s*5.41,3.48,h+2.14],.54,'cut');
      this.box(s*2.75-.23,s*2.75+.23,2.69,2.99,h-.37,h+3.8,'beam')
    }
    this.box(-4.65,4.65,2.31,3.46,h-.61,h-.06,'beam');
    this.box(-.35,.35,2.48,5.62,h+4.11,h+4.81,'beam');
    this.box(-.11,.11,5.13,5.34,h+1.4,h+4.13,'straw')
  }
  vent(h){
    this.box(-3,3,-9,-3,h+4.65,h+7.82,'stone');
    this.box(-2.43,2.43,-8.43,-3.57,h+7.82,h+10.18,'dark');
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let i=0;i<4;i++){
      const [a,b]=ring[i],x=a*2.45,y=-6+b*2.45;
      this.box(x-.3,x+.3,y-.3,y+.3,h+7.66,h+10.38,'cut');
      const p=j=>[ring[j][0]*3.74,ring[j][1]*3.74-6,h+10.21];
      this.face([p(i),p((i+1)%4),[0,-6,h+14.17]],'roof');
      this.beam(p(i),[0,-6,h+14.17],.28,'brass')
    }
    this.box(-.24,.24,-6.24,-5.76,h+13.88,h+15.56,'brass')
  }
  sign(h){
    const x=4.42,z=Math.min(h-.52,10.67);
    this.box(x-.35,x+.35,1.13,4.16,z+.71,z+1.35,'beam');
    this.solid([[x-2.75,z+1.14],[x+2.75,z+1.14],[x+2.75,z-2.91],[x,z-3.53],[x-2.75,z-2.91]],3.65,4.21,'beam');
    this.box(x-2.51,x+2.51,4.2,4.34,z-2.6,z+.89,'cloth');
    const point=(i,r)=>[x+Math.cos(i*Math.PI/8)*r,4.43,z-.62-Math.sin(i*Math.PI/8)*r];
    for(let i=-1;i<=8;i++)this.face([point(i,1.18),point(i,1.93),point(i+1,1.93),point(i+1,1.18)],'brass');
    for(const u of [x-1.48,x+1.48])this.box(u-.5,u+.5,4.37,4.52,z+.02,z+.69,'brass')
  }
  yard(){
    const rim=[[-13.41,1],[-14.6,6.45],[-13.88,13.21],[-9.83,14.73],[.4,14.26],[10.73,14.96],[14.5,13.71],[14.05,1]];
    for(let i=1;i<rim.length;i++)this.face([[0,1.06,.12],[...rim[i-1],.12],[...rim[i],.12]],'dirt');
    for(const y of [3.62,13.47]){
      for(const x of [-14,-.75])this.box(x-.38,x+.38,y-.38,y+.38,0,4.09,'beam');
      for(const z of [1.04,3.24])this.box(-14.36,-.36,y-.27,y+.27,z,z+.51,'cut')
    }
    for(const z of [1.24,3.27])this.box(-14.26,-13.73,3.78,13.42,z,z+.45,'oak');
    for(const [x,y,z] of [[10.52,4.82,.12],[10.52,8.74,.12],[10.52,6.79,2.98]]){
      this.box(x-3,x+3,y-1.87,y+1.87,z,z+2.86,'hay');
      for(const s of [-1,1])this.box(x+s*1.68-.17,x+s*1.68+.17,y-1.93,y+1.93,z+.03,z+2.94,'straw')
    }
    this.box(5,13.24,11.34,14.58,0,2.16,'oak');
    this.box(5.57,12.67,11.8,14.12,2.15,2.23,'water');
    for(const x of [5.85,12.39])this.box(x-.28,x+.28,11.26,14.66,.15,2.34,'iron')
  }
  horse(){
    const y=8.58;
    // Oval sections along the spine, then up the neck and down to the muzzle.
    const shape=(rows,mat)=>{
      let last;
      for(const [x,h,w,r,lean=0] of rows){
        const ring=Array.from({length:8},(_,i)=>{
          const a=i*Math.PI/4;
          return [x+lean*Math.sin(a),y+w*Math.cos(a),h+r*Math.sin(a)]
        });
        if(last)for(let i=0;i<8;i++){
          const j=(i+1)%8;
          this.face([last[i],last[j],ring[j],ring[i]],mat)
        }
        else this.face(ring,mat);
        last=ring
      }
      this.face(last,mat)
    };
    shape([[-11.69,5.4,.7,1],[-10.55,5.49,1.54,1.83],[-8.5,5.44,1.52,1.57],[-6.21,5.57,1.37,1.87],[-5.42,5.97,.86,1.03]],'coat');
    shape([[-6.64,6.13,1.16,1.28,-.93],[-5.72,7.49,.92,.86,-.95],[-4.52,8.86,.64,.64,-.66]],'coat');
    shape([[-5.12,8.94,.6,.74],[-4.32,8.78,.83,1.04],[-3.12,7.92,.52,.57],[-2.76,7.6,.45,.49]],'coat');
    shape([[-3.19,7.88,.56,.55],[-2.61,7.51,.47,.47]],'mane');
    this.beam([-7.28,y,7.12],[-4.94,y,9.68],.62,'mane');
    this.beam([-11.42,y,6.34],[-12.73,y,2.04],.64,'mane');
    for(const s of [-1,1]){
      this.beam([-4.56,y+s*.38,9.38],[-4.79,y+s*.56,10.58],.34,'coat');
      this.box(-4.17,-3.77,y+s*.72-.09,y+s*.72+.09,8.79,9.21,'dark');
      for(const hind of [true,false]){
        const a=hind?-10.41:-6.21,b=a+(hind?-.69:.09)+s*.43,v=y+s*.87;
        this.beam([a,v,5.29],[b,v,2.61],hind?.86:.68,'coat');
        this.beam([b,v,2.71],[b+.14,v,.62],.46,'mane');
        this.box(b-.24,b+.63,v-.31,v+.31,.11,.79,'dark')
      }
    }
  }
}
