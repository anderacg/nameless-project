'use strict';
// The land's edges and the shade of high ground (the owner, 2026-11-29: "Can you make the edge more outstanding? Or should we have
// shadow system?"; gfx/worldterrain.js terrainChunk: castAt, CAST; data/world.js WORLD_TERRAIN.cast, edge, rim). High ground throws
// a shade on the ground beside it, away from the light the buildings' and the trees' shadows fall by. Painted with it and with its
// darkness at 0 (all else the same): what it changes is only darker, never past its most; soft, no px shaded and the next not (a
// stipple); and whole across a chunk's edge into the next (the levels' window reaches west and north as far as it is looked for).
Kit.suite(({ok,info})=>{const t=T,WA=t.WorldArt,WT=t.WORLD_TERRAIN,CS=WT.cast,dark0=CS.dark;
 Kit.begin('soldier',1);(0,eval)('VS=2');
 const paint=(cx,cy)=>{const k=cy*WA.cols+cx;WA.chunks.delete(k);const j=WA.start(cx,cy);while(!j.gen.next().done);WA.done(j);const cv=j.rec.fcv;return{w:cv.width,h:cv.height,d:cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data}};
 const both=(cx,cy)=>{CS.dark=dark0;const on=paint(cx,cy);CS.dark=0;const off=paint(cx,cy);CS.dark=dark0;return{on,off}},sum=(d,o)=>d[o]+d[o+1]+d[o+2];
 // (the share of its light a px keeps under the shade, 1 none; a px too dark to tell left out: -1)
 const ratio=(P,x,y)=>{const o=(y*P.on.w+x)*4,b=sum(P.off.d,o);return b<60?-1:sum(P.on.d,o)/b};
 ok(CS.on&&CS.dark>0&&CS.dark<.6&&CS.len>0&&CS.most>=8&&CS.even>=1&&WT.edge.lip>WT.edge.lip2&&WT.edge.lip2>1&&WT.edge.foot<WT.edge.foot2&&WT.edge.foot2<1&&WT.rim.north<WT.rim.side&&WT.rim.side<1,
  'the table: a shade '+Math.round(CS.dark*100)+'% dark at its most, '+CS.len+' px of it a px of height; a lip lit '+WT.edge.lip+', a foot shaded '+WT.edge.foot+', a crest '+WT.rim.north+' and '+WT.rim.side);
 try{
  // (hilly ground: the cliffs' spots of tests/cliffface.js)
  const spots={mountain:[2856,616],bank:[4619,2717],desert:[6184,3816]};let shaded=0,all=0,lighter=0,under=0,jump=0,pairs=0,deep=1;const per=[];
  for(const [name,[x,y]] of Object.entries(spots)){const cx=Math.floor(x/t.CHUNK),cy=Math.floor(y/t.CHUNK),P=both(cx,cy);let n=0;
   for(let py=0;py<P.on.h;py++)for(let px=0;px<P.on.w;px++){const r=ratio(P,px,py);if(r<0)continue;all++;if(r>1.02)lighter++;if(r<1-CS.dark-.04)under++;if(r<.97){shaded++;n++;deep=Math.min(deep,r);
     if(px+1<P.on.w){const q=ratio(P,px+1,py);if(q>=0&&q<.97){pairs++;if(Math.abs(q-r)>.12)jump++}}}}
   per.push(name+' '+n)}
  ok(shaded>all*.005&&shaded<all*.5,'high ground shades the ground beside it: '+shaded+' px of '+all+' on three hilly chunks ('+per.join(', ')+'), '+(shaded/all*100).toFixed(1)+'%');
  ok(!lighter&&!under,'the shade only darkens, never past its most: '+lighter+' px lighter, '+under+' under '+Math.round((1-CS.dark)*100)+'% (the deepest '+Math.round(deep*100)+'%)');
  // (px side by side on the screen may be a step apart on the land, a top and a foot: those few differ; in a stipple half of them did)
  ok(pairs>100&&jump/pairs<.15,'soft: of '+pairs+' shaded px side by side, '+jump+' differ by over 12% ('+(jump/pairs*100).toFixed(1)+'%, those a step apart on the land): no stipple of shaded and unshaded px');
  // ---- whole across a chunk's edge: the last column of a chunk and the first of the next, east of it, shaded alike row by row
  {const [x,y]=spots.mountain,cx=Math.floor(x/t.CHUNK),cy=Math.floor(y/t.CHUNK);let best=null;
   for(const dx of [0,-1,1]){const A=both(cx+dx,cy),B2=both(cx+dx+1,cy);let n=0,sh=0,d=0,worst=0;for(let py=0;py<Math.min(A.on.h,B2.on.h);py++){const a=ratio(A,A.on.w-1,py),b=ratio(B2,0,py);if(a<0||b<0)continue;n++;if(a<.97||b<.97){sh++;d+=Math.abs(a-b);worst=Math.max(worst,Math.abs(a-b))}}
    if(!best||sh>best.sh)best={sh,n,d,worst,dx}}
   if(best.sh<6)info('no shade crosses a chunk\'s edge by the mountain spot ('+best.sh+' px): not checked');
   else ok(best.d/best.sh<.08,'a shade crosses from a chunk into the next whole: along their shared edge '+best.sh+' shaded px of '+best.n+', the two sides\' shade '+(best.d/best.sh*100).toFixed(1)+'% apart on average ('+Math.round(best.worst*100)+'% at worst, a px apart on a slanting edge)')}
  // ---- off: none, and the levels' window as it was
  {const [x,y]=spots.mountain,cx=Math.floor(x/t.CHUNK),cy=Math.floor(y/t.CHUNK);CS.on=false;try{const a=paint(cx,cy);CS.dark=0;const b=paint(cx,cy);CS.dark=dark0;let diff=0;for(let i=0;i<a.d.length;i++)if(a.d[i]!==b.d[i])diff++;ok(!diff,'WORLD_TERRAIN.cast.on false: no shade at all ('+diff+' px differ)')}finally{CS.on=true}}
 }finally{CS.dark=dark0;CS.on=true;WA.invalidate()}
});
