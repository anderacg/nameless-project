'use strict';
/* The small things of the road's encounters in the 3D view (the owner, 2026-12-24: "Can you check whether the encounter and all
   other sprites are in 3d?"): a camp's bedrolls and woodpile, an herbalist's basket, a toll's barrier and barrels, each a model where its picture stood
   (gfx/encounterscene.js); a fire burnt low, its smoke and a fight's dust are the fires' own parts (gfx/fire3d.js). Measured in
   the pictures' fine px (figK a map px), their colours the pictures' (ENC_INK) */
class RoadsideModel3D extends StreetModel3D{
  // A roll lying along x: its sides banded, its ends the roll's own.
  roll(x0,x1,y,r,colors,end,n=8){
    const ring=x=>Array.from({length:n},(_,i)=>{const a=(i+.5)*2*Math.PI/n;return [x,y+r*Math.sin(a),r*Math.cos(a)]});
    const a=ring(x0),b=ring(x1);
    this.belt(a,b,colors);this.face(end,a);this.face(end,b.reverse())
  }
  static ink=c=>parseInt(c.slice(1),16);
  // White wool: each blanket's colour is its instance's.
  bedroll(){
    this.roll(-4.5,4.5,1.95,1.95,[0xffffff,0xe9e9e9,0xc4c4c4,0xa8a8a8],0xb4b4b4);
    this.box(0,0,2.1,8.6,.62,1.9,0xd0d0d0)
  }
  straps(){
    const [hide,brass]=ENC_INK.strap.map(RoadsideModel3D.ink);
    for(const x of [-2.4,2.4]){
      this.roll(x-.42,x+.42,1.95,2.18,[hide],hide);
      this.box(x,3.5,1.1,.5,.7,.5,brass)
    }
    for(const x of [-4.62,4.62])this.roll(x-.05,x+.05,1.95,1.05,[0x4a4038],0x4a4038)
  }
  // What she gathered: greens, flowers or mushrooms over the wicker.
  gathered(n){
    const [dark,,mid,light]=ENC_INK.wicker.map(RoadsideModel3D.ink),{leaf,bloom,cap}=ENC_INK,I=RoadsideModel3D.ink;
    this.lathe(0,0,0,[[0,1.7],[1.5,2.45],[2.3,2.55]],[mid,light],9);
    this.lathe(0,2.1,0,[[0,2.7],[.42,2.7]],[dark],9);
    const arch=Array.from({length:6},(_,i)=>{const a=i*Math.PI/5;return [2.5*Math.cos(a),2.4+3*Math.sin(a),0]});
    for(let i=0;i<5;i++)this.beam(arch[i],arch[i+1],.42,i%2?mid:dark);
    for(let i=0;i<7;i++){
      const a=i*2.4,q=i?1.45:0,x=Math.cos(a)*q,z=Math.sin(a)*q,h=2.3+(i%3)*.22;
      if(n===2&&i%2){this.lathe(x,h,z,[[0,.26],[.6,.26]],[I(cap[2])],5);this.lathe(x,h+.6,z,[[0,.72],[.35,.58],[.58,.2]],[I(cap[0]),I(cap[1])],6)}
      else{this.lathe(x,h-.3,z,[[0,.7],[.65,.78],[1.15,.25]],[I(leaf[i%4]),I(leaf[(i+1)%4])],5);if(n===1&&i%2)this.lathe(x,h+.7,z,[[0,.42],[.45,.3]],[I(bloom[i%3])],5)}
    }
  }
  herbs0(){this.gathered(0)}
  herbs1(){this.gathered(1)}
  herbs2(){this.gathered(2)}
  // A barked log across the road on two pairs of crossed stakes.
  barrier(){
    const B=ENC_INK.bark.map(RoadsideModel3D.ink),E=ENC_INK.end.map(RoadsideModel3D.ink);
    for(const x of [-9.5,9.5]){
      for(const s of [-1,1])this.beam([x-.55*s,-.4,4.1*s],[x+.55*s,12.6,-2.6*s],1.15,s>0?B[3]:B[2]);
      this.box(x,7.1,.3,2.4,.9,2.6,B[0])
    }
    this.roll(-15.6,15.6,10.3,1.75,[B[4],B[3],B[1],B[2],B[1],B[3]],E[1],8)
  }
  // The realm's cloth knotted round it, its ends hanging.
  ribbon(){
    this.roll(-1.5,1.5,10.3,2,[0xffffff,0xdadada],0xc8c8c8);
    this.box(-.75,3.4,1.95,1.1,5.4,.24,0xf0f0f0);
    this.box(.8,4.9,2,1.05,3.9,.24,0xd2d2d2)
  }
}

class Roadside3D extends PropInstances3D{
  constructor(V){super(V);this.tint=new THREE.Color()}
  // (a woodpile, barrels: a market's own, gfx/market3d.js)
  build(key){if(key.includes(':'))return Market3D.prototype.build.call(this,key);const m=new RoadsideModel3D();m[key]();return{geo:m.geometry(),mat:this.solid}}
  // (a part in a colour of its own)
  dyed(key,x,y,z,k,a,col){const c=this.tint.set(col);this.add(key,x,y,z,k,a,k,c.r,c.g,c.b)}
  // (what a fight left in a heap, world/carcasses.js: two sacks and a strapped roll. It was the bag's own picture, stood up twice a
  //  man's height)
  spoils(x,up,z){
    const n=Math.abs(Math.round(x*3+z*7)),k=figK(),W=ENC_INK.wool,sack=(u,v,s)=>Market3D.prototype.place.call(this,'sack',x+u,up,z+v,n%97+u,s);
    sack(-1.9,-.6,1);sack(1.3,-1.1,.8);
    this.dyed('bedroll',x+.4,up,z+1.7,k,.18,W[n%W.length][2]);this.add('straps',x+.4,up,z+1.7,k,.18);return true
  }
  static turn=(n,most)=>((n%97)/96-.5)*2*most;
  // (piece p of the scene e, on its ground up high, n its variant (encVar): false, it has no model here)
  stand(e,p,up,n){
    const k=figK(),x=p.x,z=p.y;
    if(p.k==='prop'){Market3D.prototype.place.call(this,p.w,x,up,z,n%97,.86);return true}
    if(p.k==='bedroll'){const a=Roadside3D.turn(n,.5),W=ENC_INK.wool;this.dyed('bedroll',x,up,z,k,a,W[n%W.length][2]);this.add('straps',x,up,z,k,a);return true}
    if(p.k==='basket'){this.add('herbs'+n%3,x,up,z,k,Roadside3D.turn(n,.7));return true}
    if(p.k==='barrier'){this.add('barrier',x,up,z,k);this.dyed('ribbon',x,up,z,k,0,p.o.col||roadCol(e));return true}
    return false
  }
}
