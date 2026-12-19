'use strict';
// Ground as painted: cached chunks first, existing tile/height fallbacks otherwise. Coordinates are map pixels.
// Water describes the ground beneath a bridge; onDeck describes the walkable surface above it.
const WorldGround={
  depth(x,y){x=Math.floor(x);y=Math.floor(y);if(!drawnWet(x,y)||this.ice(x,y))return 0;const i=Math.floor(y/TILE)*MW+Math.floor(x/TILE),dt=waterDepths(WM)[i],D=dt<0?WATER.open:dt;
  const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);if(!c||!c.shd)return D;
  const sd=c.shd[(y-cy*CHUNK)*c.cv.width+x-cx*CHUNK];return D*Math.min(1,(sd+.5)/WATER.draw.ramp)},
  wet(x,y){x=Math.floor(x);y=Math.floor(y);if(typeof WorldArt==='undefined'||x<0||y<0||x>=MW*TILE||y>=MH*TILE)return false;const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);
  if(c&&c.wet){const w=c.cv.width,v=c.wet[(y-cy*CHUNK)*w+x-cx*CHUNK];if(v!==undefined)return v>0}return waterBand(Math.floor(y/TILE)*MW+Math.floor(x/TILE))>0},
  // (drawn frozen: the tundra's shallows painted as ice (gfx/tileatlas.js, its chunk's rec.ice). Water still for the ways, camps and
  //  herds' paths (wet), but what stands on it stands on it: no wading, no swimming, none cut off at its legs (the owner, 2026-12-04:
  //  "Please assess all sprite get cutting off issue. Check the wildlife in the picture": deer on a frozen lake's edge cut at the knee)
  ice(x,y){x=Math.floor(x);y=Math.floor(y);if(typeof WorldArt==='undefined'||x<0||y<0||x>=MW*TILE||y>=MH*TILE)return false;const cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WorldArt.chunks.get(cy*WorldArt.cols+cx);
  return !!(c&&c.ice&&c.ice[(y-cy*CHUNK)*c.cv.width+x-cx*CHUNK])},
  // (open water as drawn: wet and not frozen; what a thing there wades or swims in)
  open(x,y){return this.wet(x,y)&&!this.ice(x,y)},
  height(x,y){if(!isFinite(x)||!isFinite(y)||typeof WorldArt==='undefined')return 0;x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=MW*TILE||y>=MH*TILE)return 0;
  const WA=WorldArt,cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=WA.chunks.get(cy*WA.cols+cx);
  if(c&&c.lift){const w=c.cv.width,v=c.lift[(y-cy*CHUNK)*w+x-cx*CHUNK];if(v!==undefined)return v/(c.fr||1)}
  // (land not painted yet: the atlas's own steps (gfx/tileatlas.js atlasHeight), what its painter will lay there. The owner,
  //  2026-12-16, "Ensure that the sprite is not look like floating": it was the land's own height, the painter of old's, 20 px off
  //  on average (Ironhold's ground painted 0, told 17.5): in the 3D view, whose sight runs past what is painted, a man or a wall
  //  on such land stood that far up in the air until its chunk was painted)
  if(!WM)return 0;if(typeof atlasHeight==='function')return atlasHeight(WM)(x,y);
  if(typeof landHeight!=='function')return 0;const r=typeof sceneRes==='function'?sceneRes():1;return Math.round(Math.max(0,landHeight(WM)(x*2+1,y*2+1))*WORLD_TERRAIN.lh)/r},
  // (the ground's own row under painted px (x, y), a number: unproject's y, and no object made for it. The 3D view asks it of every
  //  card it stands, some 2,400 times a frame on a phone's walk (gfx/terrain3d.js depAt); the owner, 2026-12-19: "Can you make
  //  movement smooth and not look lagging?")
  row(x,y){if(typeof WorldArt==='undefined')return y;const fx=Math.floor(x),fy=Math.floor(y),WA=WorldArt,cx=Math.floor(fx/CHUNK),cy=Math.floor(fy/CHUNK),c=WA.chunks.get(cy*WA.cols+cx);
  if(c&&c.dep){const w=c.cv.width,d=c.dep[(fy-cy*CHUNK)*w+fx-cx*CHUNK];if(d>=0)return d+(y-fy)}return y},
  unproject(x,y){return{x,y:this.row(x,y)}},
  bridge(x,y){return bridgeShift(x,y)},
  at(x,y,out={}){
    const height=liftAt(x,y),shift=this.bridge(x,y);
    out.x=x;out.y=y;out.height=height;out.shift=shift;out.onDeck=!!(shift&&shift[2]);
    out.ice=this.ice(x,y);out.wet=drawnWet(x,y)&&!out.ice;out.depth=out.wet?drawnDepth(x,y):0;
    out.drawX=x+(shift?shift[0]:0);out.drawY=y-height+(shift?shift[1]:0);
    return out;
  }
};
