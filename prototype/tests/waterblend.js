'use strict';
// The water's colours where two waters meet (the owner, 2026-11-29: "Water color seems to have a sharp cut, can you make them blend
// more together"; gfx/worldterrain.js terrainChunk: DLR, ownSeg, fordTile; terDepthField; data/world.js WORLD_TERRAIN.water). A brook
// or a stream running into a big river: the big river's water nearest the brook's last pieces took the brook's depth, a pale wedge
// with straight sides. A ford a track was laid over (its tiles road, no bridge's mark): painted no ford, a bare pinch. (A big river
// running into a lake: the lake drew its pale shallows along the river's water as along land; looked at in pictures, one such mouth
// in seed 1's world, not measured here.) Here: a brook's water out in a big river no paler than the big river's middle beside it;
// every ford's tiles read as a ford's, no bridge's; the tables.
Kit.suite(({ok,info})=>{const t=T,WA=t.WorldArt,WT=t.WORLD_TERRAIN.water,FW=t.WORLD_WAYS.river.flow,MW=t.MW,MH=t.MH,TS=t.TILE;
 Kit.begin('soldier',1);(0,eval)('VS=2');Kit.world();const tiles=t.tiles,Rv=t.WM.river,WY=t.waysOf(WA.ensure()),lum=(d,o)=>d[o]*.3+d[o+1]*.59+d[o+2]*.11;
 ok(WT.mouth>=24&&WT.mouth<=40&&WT.up>=1&&FW.ink.length===3&&FW.ink[0]>FW.ink[1]&&FW.ink[1]>FW.ink[2]&&FW.ink[0]<=.6&&FW.wide.on[1]>=FW.wide.on[0]-.2&&FW.wide.len[1]<=12,
  'the tables: a river eases into still water over '+WT.mouth+' px, the still water\'s depth '+WT.up+' tiles up it; a streak\'s crest, body and tail '+FW.ink.join(', ')+' strong, '+FW.wide.len.join(' to ')+' px long');
 // ---- a chunk painted, its px by a place on the ground (its lift taken off: the water's surface)
 const P=new Map(),chunk=(x,y)=>{const cx=Math.floor(x/t.CHUNK),cy=Math.floor(y/t.CHUNK),k=cy*WA.cols+cx;if(!P.has(k)){WA.chunks.delete(k);const j=WA.start(cx,cy);while(!j.gen.next().done);WA.done(j);const cv=j.rec.fcv;P.set(k,{cx,cy,w:cv.width,h:cv.height,r:cv.width/t.CHUNK,d:cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data})}return P.get(k)},
  // (the mean light of the 3 x 3 px at a place, -1 off its chunk's picture or no water there (not blue))
  at=(x,y)=>{const c=chunk(x,y),fx=Math.round((x-c.cx*t.CHUNK)*c.r),fy=Math.round((y-c.cy*t.CHUNK-t.liftAt(x,y))*c.r);if(fx<1||fy<1||fx>=c.w-1||fy>=c.h-1)return -1;let s=0;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const o=((fy+b)*c.w+fx+a)*4;if(c.d[o+2]<c.d[o]+8)return -1;s+=lum(c.d,o)}return s/9},
  wideT=i=>tiles[i]===t.T_WATER&&(Rv[i]&3)>=2;
 // (the big rivers' own pieces, as wide as one, on their tiles; how far a place is from the nearest)
 const WH=t.WORLD_WAYS.river.hw[2]*t.WAY_LP-.5,SA=WY.SA,SP=WY.SP,NS=SP.length,onW=(x,y)=>{const i=Math.floor(y/TS)*MW+Math.floor(x/TS);return wideT(i)&&!WY.mouth[i]},small=s=>WY.HW[SP[s]]<WH,big=[];
 for(let s=0;s<NS;s++)if(!small(s)&&onW(SA[s*6],SA[s*6+1]))big.push(s);
 const toBig=(x,y)=>{let bd=1e9,bs=-1;for(const q of big){const d=Math.hypot(SA[q*6]-x,SA[q*6+1]-y);if(d<bd){bd=d;bs=q}}return [bd,bs]};
 // ---- a brook's or a stream's last pieces in a big river, 10 to 18 px out from the big river's line (the wedge's place): no paler
 //      than the big river's middle beside it
 // (a place over FOAM light is white water or ice, a fall's or the frost's: no colour of the water's depth, left out)
 {const E=[],FOAM=185;for(let s=0;s<NS;s++){if(!small(s)||!onW(SA[s*6],SA[s*6+1]))continue;const [d,q]=toBig(SA[s*6],SA[s*6+1]);if(d>=10&&d<=18&&(!E.length||s-E[E.length-1][0]>12))E.push([s,q])}
  let m=0,pale=0,worst=-99;const pick=E.filter((e,k)=>k%Math.max(1,Math.floor(E.length/8))===0).slice(0,8);
  for(const [s,q] of pick){const a=at(SA[s*6],SA[s*6+1]),b=at(SA[q*6],SA[q*6+1]);if(a<0||b<0||a>FOAM)continue;m++;worst=Math.max(worst,a-b);if(a-b>14)pale++}
  if(!m)info('no brook ends in a big river\'s water here ('+E.length+' found): not checked');
  else ok(!pale,'a brook run out into a big river: the water there the big river\'s, no paler than its middle beside it at '+m+' places of '+E.length+' (the most over it '+worst.toFixed(1)+' of 255; the pale wedge was 16 to 34 over)')}
 // ---- the fords: each one's tiles a ford's to the painter, a bridge's never
 if(typeof t.fordTile==='function'){const F=t.WM.crossings.filter(c=>c.kind==='ford'),B=t.WM.crossings.filter(c=>c.kind==='bridge'),road=F.filter(c=>c.tiles.some(i=>tiles[i]===t.T_ROAD)).length;
  ok(F.length>0&&F.every(c=>c.tiles.every(i=>t.fordTile(i)))&&!B.some(c=>c.tiles.some(i=>t.fordTile(i))),'every ford\'s tiles painted a ford ('+F.length+' fords, '+road+' with a track laid over its tiles), no bridge\'s ('+B.length+')')}
});
