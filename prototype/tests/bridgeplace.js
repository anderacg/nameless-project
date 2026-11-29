'use strict';
// Where a crossing may be laid (the owner, 2026-11-29, a long bridge from a lake's shore over a river's mouth, its far end on the
// water's edge: "Bridge should not build Like this and the generation still buggy"; world/worldplace.js genRoads xing, mouthy,
// placeAcrossAt, placeAcross, placeSpot, placeHoldXing; PLACE.mouth): a bridge was let span any water up to PLACE.bridge tiles, so of
// 145 bridges on six worlds 7 were over a lake's or the sea's water alone and 10 at a river's last tiles with the lake beside them.
// Now a river's crossing keeps PLACE.mouth tiles off any open water, and every crossing runs across its water (water on both sides
// of its line), never along a shore; a lake's neck may still be bridged, across it (a holding's own, the owner's earlier "bridges
// near holdings to connect to any estates that may spawn across lands", with land past each end). Every road still laid. The
// classic world, the tests', is left as it was.
Kit.suite(({ok,info})=>{const t=T,W0=t.PLACE.mouth;
 // ---- the rule itself, on a little map: a channel three tiles wide running north to south
 {const W=9,H=7,K=new Uint8Array(W*H).fill(t.T_OPEN),m={w:W,h:H,kind:K};for(let y=0;y<H;y++)for(let x=3;x<=5;x++)K[y*W+x]=t.T_WATER;
  const mid=[3*W+3,3*W+4,3*W+5];ok(t.placeAcross(m,mid,1)&&t.placeAcrossAt(m,3*W+4,1),'a crossing over a channel, water up and down it on both sides: across it');
  // (a lake's south shore: water above the line, land all along below it)
  for(let x=0;x<W;x++)for(let y=4;y<H;y++)K[y*W+x]=t.T_OPEN;const shore=[3*W+3,3*W+4,3*W+5];
  ok(!t.placeAcross(m,shore,1)&&t.placeAcross(m,[1*W+3,1*W+4,1*W+5],1),'one laid along a shore, land all down one side of it: not a crossing');
  ok(t.placeAcrossAt(m,3*W+4,W+1),'a step aslant is not asked')}
 // ---- two generated worlds
 const rows=[];let bad=0,mouth=0,open=0,all=0,fails=0;
 for(const sd of ['s1','s2']){const g=t.genWorld(t.normSettings({preset:'normal',seed:sd})),m=g.map,W=m.w,H=m.h,Rv=m.river,K=m.kind,pond=new Set((m.ponds||[]).concat(m.oases||[]).flatMap(p=>p.tiles||[])),own=new Set(m.crossings.flatMap(c=>c.tiles));
  // (open water: a lake's or the sea's tile, not a river's, a pond's nor a crossing's own)
  const openW=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return false;const i=y*W+x;return K[i]===t.T_WATER&&!(Rv[i]&3)&&!pond.has(i)&&!own.has(i)};
  let n=0,o=0,mo=0;for(const c of m.crossings){n++;const riv=c.tiles.every(i=>Rv[i]&3);
   if(!riv){o++;if(c.kind!=='bridge')bad++}else if(c.tiles.some(i=>{const x=i%W,y=(i-x)/W;for(let b=-W0;b<=W0;b++)for(let a=-W0;a<=W0;a++)if(openW(x+a,y+b))return true;return false}))mo++}
  const f=(g.relaxed||[]).filter(r=>/^roads/.test(r)).length;rows.push(sd+': '+n+' crossings, '+o+' over a lake\'s or the sea\'s water, '+mo+' within '+W0+' of a mouth, roads relaxed '+f);all+=n;open+=o;mouth+=mo;fails+=f}
 info(rows.join('; '));
 ok(all>60&&fails===0,'two worlds generated, every road laid ('+all+' crossings, the roads\' stage relaxed '+fails+' times)');
 ok(mouth===0,'no crossing of a river within '+W0+' tiles of open water: none at a river\'s mouth ('+mouth+')');
 ok(open<=8&&bad===0,'over a lake\'s or the sea\'s water only a bridge, across its neck ('+open+' of '+all+'; none a ford or a ferry)');
});
