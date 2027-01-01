'use strict';
// The water's colours where two waters meet (the owner, 2026-11-29: "Water color seems to have a sharp cut, can you make them blend
// more together"; gfx/worldterrain.js terrainChunk: DLR, ownSeg, fordTile; terDepthField; data/world.js WORLD_TERRAIN.water). A brook
// or a stream running into a big river: the big river's water nearest the brook's last pieces took the brook's depth, a pale wedge
// with straight sides. A ford a track was laid over (its tiles road, no bridge's mark): painted no ford, a bare pinch. (A big river
// running into a lake: the lake drew its pale shallows along the river's water as along land; looked at in pictures, one such mouth
// in seed 1's world, not measured here.) Here: a brook's water out in a big river no paler than the big river's middle beside it;
// every ford's tiles read as a ford's, no bridge's; the tables. (2026-12-11, the owner: "Recheck weird rivers draw on the map": a
// stream's tile beside a big river's is the big river's water; a stream's mouth on the sea or a lake with no hard step in it.)
Kit.suite(({ok,info})=>{const t=T,WA=t.WorldArt,WT=t.WORLD_TERRAIN.water,FW=t.WORLD_WAYS.river.flow,MW=t.MW,MH=t.MH,TS=t.TILE;
 Kit.begin('soldier',1);(0,eval)('VS=2');Kit.world();const tiles=t.tiles,Rv=t.WM.river,WY=t.waysOf(WA.ensure()),lum=(d,o)=>d[o]*.3+d[o+1]*.59+d[o+2]*.11;
 ok(WT.mouth>=24&&WT.mouth<=40&&WT.up>=1&&FW.ink.length===3&&FW.ink[0]>FW.ink[1]&&FW.ink[1]>FW.ink[2]&&FW.ink[0]<=.6&&FW.wide.on[1]>=FW.wide.on[0]-.2&&FW.wide.len[1]<=12,
  'the tables: a river eases into still water over '+WT.mouth+' px, the still water\'s depth '+WT.up+' tiles up it; a streak\'s crest, body and tail '+FW.ink.join(', ')+' strong, '+FW.wide.len.join(' to ')+' px long');
 // ---- a chunk painted, its px by a place on the ground (its lift taken off: the water's surface)
 const P=new Map(),chunk=(x,y)=>{const cx=Math.floor(x/t.CHUNK),cy=Math.floor(y/t.CHUNK),k=cy*WA.cols+cx;if(!P.has(k)){WA.chunks.delete(k);const j=WA.start(cx,cy);while(!j.gen.next().done);WA.done(j);const cv=j.rec.fcv;P.set(k,{cx,cy,shd:j.rec.shd,w:cv.width,h:cv.height,r:cv.width/t.CHUNK,d:cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data})}return P.get(k)},
  // (the mean light of the 3 x 3 px at a place, -1 off its chunk's picture or no water there (not blue))
  at=(x,y)=>{const c=chunk(x,y),fx=Math.round((x-c.cx*t.CHUNK)*c.r),fy=Math.round((y-c.cy*t.CHUNK-t.liftAt(x,y))*c.r);if(fx<1||fy<1||fx>=c.w-1||fy>=c.h-1)return -1;let s=0;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const o=((fy+b)*c.w+fx+a)*4;if(c.d[o+2]<c.d[o]+8)return -1;s+=lum(c.d,o)}return s/9},
  wideT=i=>tiles[i]===t.T_WATER&&(Rv[i]&3)>=2;
 // (the big rivers' own pieces, as wide as one, on their tiles; how far a place is from the nearest)
 const WH=t.WORLD_WAYS.river.hw[2]*t.WAY_LP-.5,SA=WY.SA,SP=WY.SP,NS=SP.length,onW=(x,y)=>{const i=Math.floor(y/TS)*MW+Math.floor(x/TS);return wideT(i)&&!WY.mouth[i]},small=s=>WY.HW[SP[s]]<WH,big=[];
 for(let s=0;s<NS;s++)if(!small(s)&&onW(SA[s*6],SA[s*6+1]))big.push(s);
 const toBig=(x,y)=>{let bd=1e9,bs=-1;for(const q of big){const d=Math.hypot(SA[q*6]-x,SA[q*6+1]-y);if(d<bd){bd=d;bs=q}}return [bd,bs]};
 // ---- a brook's or a stream's last pieces in a big river, 10 to 18 px out from the big river's line (the wedge's place): no paler
 //      than the big river's middle beside it; looked at where the drawn land is SHORE px off or more (nearer, the shallows along any
 //      bank are paler, as they should be)
 // (a place over FOAM light is white water or ice, a fall's or the frost's: no colour of the water's depth, left out)
 {const E=[],FOAM=185,SHORE=18,off=(x,y)=>{const c=chunk(x,y);return c.shd[(Math.floor(y)-c.cy*t.CHUNK)*t.CHUNK+Math.floor(x)-c.cx*t.CHUNK]};for(let s=0;s<NS;s++){if(!small(s)||!onW(SA[s*6],SA[s*6+1]))continue;const [d,q]=toBig(SA[s*6],SA[s*6+1]);if(d>=10&&d<=18&&(!E.length||s-E[E.length-1][0]>12))E.push([s,q])}
  let m=0,pale=0,worst=-99;for(const [s,q] of E){if(m>=8)break;if(off(SA[s*6],SA[s*6+1])<SHORE)continue;const a=at(SA[s*6],SA[s*6+1]),b=at(SA[q*6],SA[q*6+1]);if(a<0||b<0||a>FOAM)continue;m++;worst=Math.max(worst,a-b);if(a-b>14)pale++}
  if(!m)info('no brook ends in a big river\'s water here ('+E.length+' found): not checked');
  else ok(!pale,'a brook run out into a big river: the water there the big river\'s, no paler than its middle beside it at '+m+' places of '+E.length+' (the most over it '+worst.toFixed(1)+' of 255; the pale wedge was 16 to 34 over)')}
 // ---- a brook run into a river ends in its water (2027-01-01: one ended on the bank, the middle of the river's 2 x 2 tiles taken for its
 //      water: worldways.js joinRiver): the end of every brook beside a river's tile in some other way's band, or in a lake's drawn water
 {let n=0;const dry=[];for(let s=0;s<NS;s++){if(s+1<NS&&SP[s+1]===SP[s]+1)continue;if(WY.HW[SP[s]]>t.WORLD_WAYS.river.brook[1]*t.WAY_LP*1.4)continue;const x=SA[s*6+2],y=SA[s*6+3],i=Math.floor(y/TS)*MW+Math.floor(x/TS);
   if(![0,1,-1,MW,-MW,MW+1,MW-1,1-MW,-1-MW].some(d=>tiles[i+d]===t.T_WATER&&(Rv[i+d]&3)))continue;n++;let s0=s;while(s0>0&&SP[s0]===SP[s0-1]+1)s0--;
   let on=tiles[i]===t.T_WATER&&!(Rv[i]&3)&&t.drawnWet(x,y);for(let q=0;q<NS&&!on;q++){if(q>=s0&&q<=s)continue;const x1=SA[q*6],y1=SA[q*6+1],dx=SA[q*6+2]-x1,dy=SA[q*6+3]-y1,f=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));on=Math.hypot(x-x1-dx*f,y-y1-dy*f)<=Math.max(SA[q*6+4],SA[q*6+5])+.5}
   if(!on)dry.push(Math.round(x)+','+Math.round(y))}
  ok(n>0&&!dry.length,'a brook into a river ends in its water: '+(n-dry.length)+' of '+n+(dry.length?'; on the bank at '+dry.slice(0,5).join('; '):''))}
 // ---- a stream beside a big river (2026-12-11, the owner: "Recheck weird rivers draw on the map"): a one-tile river tile next to a
 //      big river's is the big river's water to the painter (riverWide), not a band of its own with a sliver of land between
 {let n=0,bad=0;for(let i=0;i<MW*MH;i++){if(tiles[i]!==t.T_WATER||(Rv[i]&3)!==1)continue;const x=i%MW,y=(i-x)/MW;let by=false;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH&&wideT(v*MW+u))by=true}if(!by)continue;n++;if(!(window.riverWide&&window.riverWide(i)))bad++}
  ok(n>0&&!bad,'a stream\'s tile beside a big river\'s drawn as the big river\'s water: '+(n-bad)+' of '+n+' (seed 1 was none of 77)')}
 // ---- a stream's mouth on the sea or a lake: along its line from 12 px up it to 16 px out, no step in the light over 3 px more than
 //      MOUTH at a fifth of them at most (the sea's beach was drawn across it and its pale band cut square against the still water);
 //      the frost's left out (its shore is ice, a hard edge as meant)
 {const MOUTH=32,L=(x,y)=>{const c=chunk(x,y),fx=Math.round((x-c.cx*t.CHUNK)*c.r),fy=Math.round((y-c.cy*t.CHUNK-t.liftAt(x,y))*c.r);if(fx<1||fy<1||fx>=c.w-1||fy>=c.h-1)return -1;let s=0;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s+=lum(c.d,((fy+b)*c.w+fx+a)*4);return s/9},still=(x,y)=>{const i=Math.floor(y/TS)*MW+Math.floor(x/TS);return tiles[i]===t.T_WATER&&!(Rv[i]&3)},
   riv=(x,y)=>(Rv[Math.floor(y/TS)*MW+Math.floor(x/TS)]&3)>0;
  const J=[];for(let s=0;s<NS;s++){if(!small(s)||WY.HW[SP[s]]>t.WORLD_WAYS.river.hw[1]*t.WAY_LP*2)continue;const x0=SA[s*6],y0=SA[s*6+1],x1=SA[s*6+2],y1=SA[s*6+3];if(!riv(x0,y0)||!still(x1,y1)||t.WM.clim[Math.floor(y1/TS)*MW+Math.floor(x1/TS)]===t.CLIM.frost)continue;
   const l=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/l,uy=(y1-y0)/l,v=[];for(let d=-12;d<=l+16;d++)v.push(L(x0+ux*d,y0+uy*d));let m=0;for(let k=0;k+3<v.length;k++)if(v[k]>=0&&v[k+3]>=0)m=Math.max(m,Math.abs(v[k+3]-v[k]));J.push(m)}
  J.sort((a,b)=>a-b);const over=J.filter(m=>m>MOUTH).length;
  if(!J.length)info('no stream runs into still water here: not checked');
  else ok(over<=Math.floor(J.length/5),'a stream run into the sea or a lake eases into it: the light along its line steps more than '+MOUTH+' over 3 px at '+over+' of '+J.length+' mouths (median '+J[J.length>>1].toFixed(1)+', most '+J[J.length-1].toFixed(1)+'; seed 1 was 10 of 14, median 47.8)')}
 // ---- a brook or a stream into the sea or a lake ends on its water as painted (the owner, 2026-12-21: "they should always connect to
 //      water sources": the end lay at its last tile's middle, where the painter drew beach, so it stopped a tile short): the last
 //      px of each such way's line blue, never the beach's sand (WORLD_WAYS.river.inlet); up to 12 looked at
 {const sand=(x,y)=>{const c=chunk(x,y),fx=Math.round((x-c.cx*t.CHUNK)*c.r),fy=Math.round((y-c.cy*t.CHUNK-t.liftAt(x,y))*c.r);if(fx<0||fy<0||fx>=c.w||fy>=c.h)return false;const o=(fy*c.w+fx)*4;return c.d[o]>c.d[o+2]+12},
   still=(x,y)=>{const i=Math.floor(y/TS)*MW+Math.floor(x/TS);return tiles[i]===t.T_WATER&&!(Rv[i]&3)},ends=[];
  for(let s=0;s<NS;s++){if(s+1<NS&&SP[s+1]===SP[s]+1)continue;const x=SA[s*6+2],y=SA[s*6+3];if(small(s)&&still(x,y)&&t.WM.clim[Math.floor(y/TS)*MW+Math.floor(x/TS)]!==t.CLIM.frost)ends.push([x,y])}
  const pick=ends.filter((e,k)=>k%Math.max(1,Math.floor(ends.length/12))===0).slice(0,12),dry=pick.filter(([x,y])=>sand(x,y));
  if(!pick.length)info('no brook runs into still water here: not checked');
  else ok(!dry.length,'a brook into the sea or a lake ends on its water as painted: '+(pick.length-dry.length)+' of '+pick.length+' looked at ('+ends.length+' in all)'+(dry.length?'; on the beach at '+dry.slice(0,3).map(e=>e.map(Math.round).join(',')).join('; '):''))}
 // ---- nothing standing on the water (2026-12-11, the owner: "Trees should not float above water"): in every chunk by a stream's tile
 //      beside a wide river's or a stream's mouth on still water, no tree, bush or stone with its foot on water drawn there (reeds and lily pads stand in it)
 {const ch=new Set(),kinds={};for(let i=0;i<MW*MH;i++){if(tiles[i]!==t.T_WATER||(Rv[i]&3)!==1)continue;const x=i%MW,y=(i-x)/MW;let by=false;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH&&tiles[v*MW+u]===t.T_WATER&&(wideT(v*MW+u)||!(Rv[v*MW+u]&3)))by=true}
   if(by)ch.add(Math.floor(y*TS/t.CHUNK)*WA.cols+Math.floor(x*TS/t.CHUNK))}
  let n=0,wet=0;const bad=[];for(const k of ch){const cx=k%WA.cols,cy=(k-cx)/WA.cols;WA.chunks.delete(k);const j=WA.start(cx,cy);while(!j.gen.next().done);WA.done(j);const rec=j.rec;
   for(const p of rec&&rec.props||[]){if(p.kind==='reeds'||p.kind==='lily')continue;n++;kinds[p.kind]=(kinds[p.kind]||0)+1;if(t.drawnWet(Math.floor(p.x),Math.floor(p.y))){wet++;if(bad.length<4)bad.push(p.kind+' '+Math.floor(p.x)+','+Math.floor(p.y))}}}
  ok(ch.size>0&&n>0&&!wet,'no tree, bush or stone on the water: '+wet+' of '+n+' in '+ch.size+' chunks by a stream\'s join ('+Object.entries(kinds).map(e=>e.join(' ')).join(', ')+')'+(bad.length?'; '+bad.join('; '):''))}
 // ---- the fords: each one's tiles a ford's to the painter, a bridge's never
 if('fordTile' in window){const F=t.WM.crossings.filter(c=>c.kind==='ford'),B=t.WM.crossings.filter(c=>c.kind==='bridge'),road=F.filter(c=>c.tiles.some(i=>tiles[i]===t.T_ROAD)).length;
  ok(F.length>0&&F.every(c=>c.tiles.every(i=>t.fordTile(i)))&&!B.some(c=>c.tiles.some(i=>t.fordTile(i))),'every ford\'s tiles painted a ford ('+F.length+' fords, '+road+' with a track laid over its tiles), no bridge\'s ('+B.length+')')}
});
