'use strict';

/* What the trees of the 3D view are made of (the owner, 2026-12-24: "Check tree house and make tree more realistic and blend with
   biomes"; before, a crown was a few smooth lumps, a fir three stacked cones, a trunk ended sharp on the ground). A crown is dark
   masses inside sprays of leaves, cut out leaf by leaf; a fir's boughs, a palm's fronds and a willow's strands are the same sprays
   laid their own way. The forest (trees3d.js) and the trees houses are built in (crowns3d.js) are both made of them.
   TREE3D: core: how much of a mass its dark inside fills, how many tones darker; spray: a leaf spray's size by its mass's, how far
   one turns from its mass's surface, how far its light goes round to the sky; tone: how far a crown's tones go from its foot to its
   top; soil: the ground's colour at a tree's foot (how high it climbs the trunk, its heap's radius and height; all by the tree's
   height), ring: how far round the foot it is read (px), hue: how far the leaves go
   to its hue, white: how much of that and of a tree's own warmth a snowy one takes; land: the ground's colour by
   climate where none is painted (a fight's own field) */
const TREE3D={
  core:{fill:.8,dark:1},spray:{size:.55,turn:.42,sky:.35},tone:2.7,
  soil:{climb:.05,heap:.058,high:.016,ring:9,hue:.22,white:.15},
  land:{grass:0x6f8a3e,desert:0xc9a56b,frost:0xd9dfe6,swamp:0x5c6a3c}
};

// The sheet: the props' own (PropArt3D) below, sixteen sprays above it, grey for the leaves' colours to tint, clear between leaves.
class TreeArt3D{
  static tiles={broad:0,broad2:1,fine:2,bough:3,needle:4,frond:5,strand:6,fruit:7,twig:8,flat:9,moss:10,tuft:11};
  static sheet(){
    if(this.cv)return this.cv;
    const cv=this.cv=mkcv(64,128),g=cv.getContext('2d');
    g.drawImage(PropArt3D.sheet(),0,64);
    const im=g.createImageData(64,64),d=im.data;
    for(const [name,t] of Object.entries(this.tiles)){
      const X=t%4*16,Y=(t>>2)*16;
      const dot=(x,y,v,red)=>{
        x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>15||y>15)return;
        const i=4*((Y+y)*64+X+x);d[i]=v;d[i+1]=d[i+2]=red?54:v;d[i+3]=255
      };
      this[name](dot,(a,b)=>hs(a,b,900+t))
    }
    g.putImageData(im,0,0);return cv
  }
  // leaves strewn over a round spray, the later over the earlier, each lit along its upper side
  static leaves(dot,r,n,R,len,wide){
    for(let i=0;i<n;i++){
      const a=i*2.4+r(i,1)*.7,d=R*Math.sqrt((n-i-.3)/n),x=7.5+d*Math.cos(a),y=7.5+d*Math.sin(a);
      const t=a+(r(i,2)-.5)*1.3,c=Math.cos(t),s=Math.sin(t),tone=164+62*r(i,3)+22*(1-y/15);
      for(let u=-len;u<=len;u+=.5)for(let v=-wide;v<=wide;v+=.5){
        if(Math.abs(v)>wide*(1-Math.abs(u)/(len+.6)))continue;
        dot(x+u*c-v*s,y+u*s+v*c,Math.min(255,tone+(u*s+v*c<0?26:-20)))
      }
    }
  }
  static broad(dot,r){this.leaves(dot,r,30,6.6,1.5,1.2)}
  static broad2(dot,r){this.leaves(dot,r,25,6.4,1.7,1.4)}
  static fine(dot,r){this.leaves(dot,r,32,6.8,1.1,.8)}
  static flat(dot,r){this.leaves(dot,r,34,6.7,1.1,.8)}
  static fruit(dot,r){
    this.leaves(dot,r,30,6.6,1.5,1.2);
    for(const [x,y] of [[4,9],[10,5]]){dot(x,y,255,true);dot(x+1,y,255,true);dot(x,y+1,235,true)}
  }
  // needles all round a shoot's end
  static needle(dot,r){
    for(let i=0;i<46;i++){
      const a=i*2.4,l=4.5+2.9*r(i,1),v=150+90*r(i,2);
      for(let u=.6;u<l;u+=.5)dot(7.5+u*Math.cos(a),7.5+u*Math.sin(a),v+(u>l-1.2?18:0))
    }
  }
  // half a fir's bough: its spine along the top, from the trunk (left) out, its needles hanging from it, short at the tip
  static bough(dot,r){
    for(let x=0;x<16;x++){
      const l=(x>13?16-x:4+8.5*Math.sin(Math.min(1,(x+3)/9)*1.57)*(x>7?1-(x-7)/13:1))+3*r(x,1);
      for(let y=0;y<l;y++)if(y<l-3||r(x,y+4)>.33)dot(x+(y>5?1:0),y,Math.max(118,236-8*y+34*(r(x>>1,y>>1)-.5)-(x%3===2&&y>2?34:0)))
    }
  }
  // half a palm's frond: its rib along the top, its leaflets swept to the tip with the sky between
  static frond(dot,r){
    for(let x=0;x<16;x++)dot(x,0,228);
    for(let x=-3;x<16;x+=2){
      const l=x>10?17-x:11+3*r(x+4,1);
      for(let u=0;u<l;u+=.5){const X=x+u*.55;dot(X,1+u,220-7*u);if(u<l*.6)dot(X+1,1+u,176-5*u)}
    }
  }
  // a willow's strands, hung from the top
  static strand(dot,r){
    for(let x=0;x<16;x++){
      if(x%4===3)continue;
      const l=9+7*r(x,1);for(let y=0;y<l;y++)if(r(x,y+20)>.14)dot(x+(y>>3)*(r(x,2)<.5?0:1),y,228-5*y-(x%4===2?42:0))
    }
  }
  static moss(dot,r){for(let x=1;x<15;x++){if(r(x,3)<.3)continue;const l=4+11*r(x,1);for(let y=0;y<l;y++)dot(x,y,214-6*y-30*r(x,y))}}
  // bare twigs, forked from the foot (below) up
  static twig(dot,r){
    const grow=(x,y,a,l,k)=>{
      for(let u=0;u<l;u+=.6)dot(x+u*Math.cos(a),y+u*Math.sin(a),236-26*k);
      if(k<3)for(const q of [-.55,.5])grow(x+l*Math.cos(a),y+l*Math.sin(a),a+q+(r(k,l*3|0)-.5)*.4,l*.66,k+1)
    };
    grow(7.5,15,-1.57,5.4,0)
  }
  // what grows about a tree's foot
  static tuft(dot,r){for(let x=0;x<16;x++){const l=2+9*r(x,1)*(1-Math.abs(x-7.5)/11);for(let y=0;y<l;y++)dot(x+(y>4&&r(x,5)>.5?1:0),15-y,176+7*y)}}
}
