'use strict';
// Bridges by the land's levels (the owner, 2026-12-01: "Fix bridge generation, avoid using stair bridge, the concept is that when to
// connect between two lands it check nearest opposite side land neighbors, the bridge require same level land to be no stair, or
// going to higher one will require stair"; "Also bridge like in attached picture is also not allow, it's over kill": a stone bridge
// laid down a stream by a city's castle wall, beside the land, stairs at its lower end; "Use one with stair (but not too dramatic
// stair)", its length "adjustable but 3-4 is fine"; world/worldplace.js placeShort, placeLevel, placeRise, PLACE.bridge, PLACE.stair,
// PLACE_ROAD.xing.stair; gfx/worldways.js bridgeDeck, bridgePic). On generated worlds every bridge spans PLACE.bridge water tiles at
// most, across its water to the nearest land (never down a stream nor along a shore), its banks within PLACE.stair levels; drawn,
// its deck at its higher bank: no stairs there, a few steps at most down to the lower, none where its banks stand level.
Kit.suite(({ok,info})=>{const t=T,P=t.PLACE;
 // ---- the rule on a little map: a stream two tiles wide running north to south, a pool three by three
 {const W=9,H=9,K=new Uint8Array(W*H).fill(t.T_OPEN),m={w:W,h:H,kind:K};for(let y=0;y<H;y++)for(let x=3;x<=4;x++)K[y*W+x]=t.T_WATER;
  ok(t.placeShort(m,4*W+2,1,2)&&!t.placeShort(m,1*W+3,W,3),'over a stream two tiles wide: across it to the nearest land, never 3 tiles down it');
  K.fill(t.T_OPEN);for(let y=3;y<=5;y++)for(let x=3;x<=5;x++)K[y*W+x]=t.T_WATER;
  ok(t.placeShort(m,4*W+2,1,3)&&t.placeShort(m,2*W+4,W,3),'over a pool as wide as it is long: either way')}
 // ---- generated worlds: where each bridge is laid
 const rows=[],RISE=[];let n=0,long=0,along=0,steep=0,level=0,fails=0,keep=null;
 for(const sd of ['s1','s2','s3','s6']){const g=t.genWorld(t.normSettings({preset:'normal',seed:sd})),m=g.map,B=m.crossings.filter(c=>c.kind==='bridge'),bad=[];if(sd==='s6')keep=g;
  // (the map as each crossing found it: every crossing's tiles the water they span)
  const K=m.kind.slice();for(const c of m.crossings)for(const i of c.tiles)K[i]=t.T_WATER;const mw={w:m.w,h:m.h,kind:K};
  for(const c of B){n++;const k=c.tiles.length,s=c.tiles.length>1?c.tiles[1]-c.tiles[0]:c.tiles[0]-c.i,rise=t.placeRise(m,c.i,c.j);RISE.push(rise);
   const at=(c.i%m.w)+','+Math.floor(c.i/m.w);if(k>P.bridge){long++;bad.push(at+' '+k+' tiles')}
   if(!t.placeAcross(mw,c.tiles,s)||!t.placeShort(mw,c.i,s,k)){along++;bad.push(at+' down its water')}
   if(rise>P.stair+1e-9){steep++;bad.push(at+' banks '+rise.toFixed(2)+' levels apart')}if(rise<=.25)level++}
  const f=(g.relaxed||[]).filter(r=>/^roads/.test(r)).length;fails+=f;
  rows.push(sd+': '+B.length+' bridges'+(bad.length?' ('+bad.slice(0,4).join('; ')+')':'')+', the roads\' stage relaxed '+f)}
 info(rows.join('; '));RISE.sort((a,b)=>a-b);
 info(n+' bridges: '+level+' with banks within a quarter level (level), the median '+RISE[RISE.length>>1].toFixed(2)+' levels apart, the most '+RISE[RISE.length-1].toFixed(2));
 ok(n>60&&!long,'every bridge spans '+P.bridge+' water tiles at most (PLACE.bridge)');
 ok(!along,'every bridge runs across its water to the nearest land, never down a stream nor along a shore ('+along+' not)');
 ok(!steep,'every bridge\'s two banks within '+P.stair+' level (PLACE.stair: its stairs a terrace\'s step at most; '+steep+' more)');
 ok(fails===0,'every road still laid on the four worlds');
 // ---- one of them drawn (Normal s6, its city Wardhurst's bridge the one that ran down the stream by its castle): each bridge's deck
 //  at its higher bank, no stairs at that end, at most a terrace's step of them down to the lower, none where its banks stand level
 {const m=t.installWorld(keep),W=m.w,WA=t.WorldArt,C=t.CHUNK,r=t.sceneRes(),k=r/2,BG=t.WORLD_WAYS.bridge,ST=BG.stair,lh=t.WORLD_TERRAIN.lh,TL=t.TILE,
   most=Math.ceil(P.stair*lh/(ST.rise*k)),BR=(t.waysOf(WA.ensure()).bridges||[]).filter(b=>!b.small),deck=[],hiSt=[],loSt=[],lvSt=[],lens=[],past=[],fit=[];let dry=0;
  for(const b of BR){for(const sg of [-1,0,1]){const x=b.mx+sg*b.ux*(b.L/2+BG.reach+8),y=b.my+sg*b.uy*(b.L/2+BG.reach+8);WA.chunk(Math.max(0,Math.min(WA.cols-1,Math.floor(x/C))),Math.max(0,Math.min(WA.rows-1,Math.floor(y/C))))}
   b.pic=t.bridgePic(b,r);b.picR=r;if(!b.pr){dry++;continue}/* (no water drawn under it: no bridge) */const p=b.pr,c=b.c,Li=t.placeLevel(m,c.i),Lj=t.placeLevel(m,c.j),at=(c.i%W)+','+Math.floor(c.i/W),
     steps=[Math.ceil(p.sA/(ST.tread*k)),Math.ceil((p.hi-p.lo-p.sB)/(ST.tread*k))],hi=Li>=Lj?0:1;
   lens.push((p.hi-p.lo)/r/TL);
   // (its deck against the water drawn under its line: how far it runs past the water at each end, game px)
   {const a=p.lo+p.sA,z=p.lo+p.sB;let f0=1e9,f1=-1e9;for(let s=a;s<=z;s++)if(t.drawnWet(b.mx+b.ux*s/r,b.my+b.uy*s/r)){if(s<f0)f0=s;if(s>f1)f1=s}
    const wet=f1>=f0?(f1-f0+1)/r:0,most=Math.max(BG.over,(BG.least-wet)/2)+1.5,o=[(f0-a)/r,(z-f1)/r];fit.push([(z-a)/r,wet]);if(f1<f0||o[0]>most||o[1]>most)past.push(at+' '+((z-a)/r).toFixed(1)+' px over '+wet.toFixed(1)+' ('+o.map(v=>v.toFixed(1)).join('/')+')')}
   if(Math.abs(b.dk-Math.max(Li,Lj))>1e-9||p.DL-Math.round(b.dk*lh)>ST.rise*k)deck.push(at+': deck '+(p.DL/lh).toFixed(2)+' levels, its banks '+Li.toFixed(2)+' and '+Lj.toFixed(2));
   if(steps[hi]>0)hiSt.push(at+' '+steps[hi]);if(steps[1-hi]>most)loSt.push(at+' '+steps[1-hi]);if(Math.abs(Li-Lj)<=.25&&steps[0]+steps[1]>0)lvSt.push(at+' '+steps.join('/'))}
  lens.sort((a,b)=>a-b);ok(lens[lens.length-1]<=P.bridge+2,'Normal s6 drawn: '+BR.length+' bridges, '+lens[0].toFixed(2)+' to '+lens[lens.length-1].toFixed(2)+' tiles long, stairs and all: none over its water and a tile onto each bank ('+(P.bridge+2)+' tiles; one ran 6)');
  // (no longer than its water as drawn (the owner, 2026-12-05, a stone bridge four times its river's width: "fix the bridge length not
  //  to over engineer"): its length was its water's tiles' and 6 px more each end, but a river is drawn a band narrower than its tiles,
  //  so decks ran 10 to 20 px onto each bank, 44 px over 23 px of water on average. Now the water painted under its line and
  //  bridge.over px onto each bank (bridge.least px at least); none over a strait the painter drew as sand)
  {const av=k=>fit.reduce((s,q)=>s+q[k],0)/Math.max(1,fit.length);
   ok(fit.length&&!past.length,'each bridge ('+fit.length+') as long as the water drawn under it and '+BG.over+' px onto each bank, no longer (decks '+av(0).toFixed(1)+' px over '+av(1).toFixed(1)+' px of water on average'+(dry?'; '+dry+' crossing'+(dry>1?'s':'')+' drawn dry: no bridge':'')+')'+(past.length?': not '+past.slice(0,6).join('; '):''))}
  ok(BR.length&&!deck.length,'each bridge\'s deck at its higher bank\'s level (bridgeDeck), never raised over both'+(deck.length?': not '+deck.slice(0,4).join('; '):''));
  ok(!hiSt.length,'no stairs at a bridge\'s higher end'+(hiSt.length?': '+hiSt.slice(0,6).join(' '):''));
  ok(!loSt.length,'at most '+most+' steps down to its lower bank (a terrace\'s step)'+(loSt.length?': '+loSt.slice(0,6).join(' '):''));
  ok(!lvSt.length,'none on a bridge whose banks stand level'+(lvSt.length?': '+lvSt.slice(0,6).join(' '):''))}
});
