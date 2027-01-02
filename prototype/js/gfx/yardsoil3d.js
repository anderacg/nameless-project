'use strict';

// The ground of a yard trodden bare and grown over, for the 3D view's drill ground, tilt yard, arena and stables (the owner,
// 2027-01-02: "fix the square look terrain, textures"; each picked grass or earth a square cell of 2.5 px at a time, and its edges
// ran square). Both grounds are mixed by smooth noise laid askew to the plot, and meet along a line that wanders and frays.
// Sizes in plot px (2 texels each): wander, how far the line strays; fray, how wide the two mix; patch, the size of a worn or a green
// spot where neither is asked for; earth and grass, the size of their own lighter and darker spots; pool, the share above which the
// second earth shows (a swamp's puddles, a frost's trampled snow); grain, a texel's own shade either way.
const YARD_SOIL={wander:5,fray:2.4,patch:13,reach:26,earth:8,grass:6,pool:[.5,.64],grain:.11,tuft:.16,stone:.988};
class YardSoil{
  static smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  // (smooth noise 0 to 1, spots s px across, in two sizes, turned off the plot's square)
  static noise(x,y,s,seed){
    const X=(x*.83+y*.56)/s,Y=(y*.83-x*.56)/s;
    return wnoise2(X,Y,seed)*.68+wnoise2(X*2.3+9.1,Y*2.3-4.7,seed+1)*.32
  }
  // How far inside (px; outside, less than 0) a round-cornered patch about (cx, cy), w and d px to its sides.
  static patch(x,y,cx,cy,w,d=w){
    const r=Math.min(w,d);
    return r-Math.hypot(Math.max(0,Math.abs(x-cx)-w+r),Math.max(0,Math.abs(y-cy)-d+r))
  }
  // The same of ground worn here and there, share of it bare.
  static worn(x,y,share,seed){const S=YARD_SOIL;return (this.noise(x,y,S.patch,seed+11)-.5+(share-.5)*.5)*S.reach}
  static mix(a,b,t){return a.map((c,i)=>c+(b[i]-c)*t)}
  // The ground at (x, y), bare px inside what is trodden: pen's grass (a) and earth (b), two shades each (gfx/structures.js PEN).
  static ink(pen,bare,x,y,seed){
    const S=YARD_SOIL,u=Math.floor(2*x),v=Math.floor(2*y),grain=hs(u,v,seed)-.5;
    const line=bare+(this.noise(x,y,7,seed+21)-.5)*2*S.wander+grain*1.6,t=this.smooth(-S.fray/2,S.fray/2,line);
    const earth=this.mix(...pen.b,this.smooth(...S.pool,this.noise(x,y,S.earth,seed+31)+grain*.06));
    const tuft=hs(u,Math.floor((v+3*hs(u,7,seed))/3),seed+5)-.5,grass=this.mix(...pen.a,this.smooth(.3,.7,this.noise(x,y,S.grass,seed+41)));
    const k=1+grain*2*S.grain+tuft*2*S.tuft*(1-t)+(t>.9&&grain+.5>S.stone?.22:0);
    return [...this.mix(grass,earth,t).map(c=>Math.min(255,c*k)),255]
  }
}
