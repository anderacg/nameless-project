'use strict';
/* What stands by a building for its trade, as models in the 3D view (the owner, 2026-12-25: "Make sure building's props are maych
   with the building theme, like military barrack should have different theme"): a barracks' piled pikes, its shields on their rail
   and its arms chest; a smith's coal and iron bars; a stable's bale of hay. A dressing's goods name them (gfx/structures.js
   LOT_DRESS.theme, DRESS_GOOD, which paints the same things in 2D) and Market3D stands them (gfx/market3d.js build). */
class TradeModel3D extends TimberModel3D{
  static types=new Set(['pikes','shields','chest','coal','ingots','bale']);
  static steel=[0xb9bec8,0x7d828c,0x4a4e58];
  static paint=[0xa23a30,0x2f5a8a,0xc8a24a];
  static coal=[0x2a2628,0x3a3438,0x1c1a1c];
  static hay=[0xe6c765,0xcfa646,0xa8802f];
  // Three pikes piled: their feet apart, crossed and bound near their heads.
  pikes(){
    const [,oak,gold]=this.wood,[bright]=TradeModel3D.steel;
    for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3+.5,c=Math.cos(a),s=Math.sin(a);
      const foot=[c*2.3,0,s*2.3],tip=[-c*1.1,13.2,-s*1.1];
      const at=t=>foot.map((v,j)=>v+(tip[j]-v)*t);
      this.beam(foot,at(.88),.34,i?oak:gold);
      this.beam(at(.88),at(.95),.52,bright);
      this.beam(at(.95),tip,.24,bright)
    }
    this.lathe(0,8.6,0,[[0,.62],[.6,.62]],[0xcdb98a,0xb09a6c],6)
  }
  // Two round shields leaning on a low rail.
  shields(){
    const [dark,oak]=this.wood;
    for(const x of [-3.1,3.1])this.box(x,0,-.6,.5,3.4,.5,dark);
    this.box(0,2.9,-.6,6.9,.42,.42,oak);
    [-1.65,1.65].forEach((x,i)=>this.shield(x,TradeModel3D.paint[(this.v+i)%3]))
  }
  // A round shield at x: its rim on the ground, its top on the rail, its boss to the front.
  shield(x,color){
    const [bright,,iron]=TradeModel3D.steel,r=2.35,tilt=.38,c=Math.cos(tilt),s=Math.sin(tilt);
    const ring=(size,out)=>Array.from({length:12},(_,i)=>{
      const t=i*Math.PI/6,u=Math.cos(t)*size,v=Math.sin(t)*size;
      return [x+u,r*c+.05+v*c+s*out,.55-v*s+c*out]
    });
    const back=ring(r,0),front=ring(r,.4),boss=ring(.78,.46),cap=ring(.4,.92);
    this.belt(back,front,[iron]);
    this.face(iron,back.slice().reverse());this.face(iron,front);
    this.face(color,ring(r-.42,.46));
    this.belt(boss,cap,[bright]);this.face(bright,cap)
  }
  // An arms chest: iron bands and a lock.
  chest(){
    const [,oak,gold]=this.wood,[bright,,iron]=TradeModel3D.steel;
    this.box(0,0,0,5.4,2.5,3.1,oak);
    this.box(0,2.5,0,5.6,.95,3.3,gold);
    for(const x of [-1.7,1.7])this.box(x,0,0,.5,3.52,3.4,iron);
    this.box(0,1.75,1.62,.9,.95,.25,bright)
  }
  // A heap of coal as high as a man's knee (it stands in his way), a few lumps fallen round it.
  coal(){
    const C=TradeModel3D.coal;
    this.lathe(0,0,0,[[0,2.9],[1.3,2.5],[2.6,1.5],[3.6,.5]],C,7);
    for(const [x,z,size] of [[2.3,.9,.8],[-2.1,1.4,.7],[.6,-2.4,.75],[-1.4,-1.9,.6]]){
      this.lathe(x,0,z,[[0,size],[size*.8,size*.55]],[C[1],C[2]],5)
    }
  }
  // Iron bars stacked, three under two.
  ingots(){
    const [bright,mid]=TradeModel3D.steel;
    for(const [x,y] of [[-1.5,0],[0,0],[1.5,0],[-.75,.72],[.75,.72]]){
      this.box(x,y,0,1.25,.7,3.8,mid);
      this.box(x,y+.7,0,.95,.06,3.5,bright)
    }
  }
  // A bale of hay bound twice, knee high.
  bale(){
    const [light,mid]=TradeModel3D.hay,[dark]=this.wood;
    this.box(0,0,0,5,3.5,3.2,mid);
    this.box(0,3.5,0,4.8,.12,3,light);
    for(const x of [-1.4,1.4])this.box(x,0,0,.22,3.66,3.3,dark)
  }
}
