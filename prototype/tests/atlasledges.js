'use strict';
// The ledges and bridges where the tile atlas paints the map (the owner, 2026-12-02: "recheck pathfinding, I plan to use atlas mode
// right now it seems to avoid path that by the look of my eye it should be able to cross"; "Over engineer bridge still exist"). The
// ledges were the other painter's faces (landHeight's), the plains' small ones never painted by the atlas: a way went round ground
// that looked open. Now the atlas paints the map (the only painter since 2026-12-03) and its ledges are its own faces (tileatlas.js
// atlasHeight, map.js ledgeBits src); the generator's camps still by the land's (asked for by name), so a world is made the same. And a bridge's deck stood at the other painter's level, stairs a tile and a half down each end to the
// atlas's flat banks: now at its banks as painted (worldways.js bridgePic).
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,TILE=t.TILE;Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});G.quietEvents=true;G.mode='world';G.modal=false;t.CHEAT.noFog=true;
 const WM=t.WM,MW=t.MW,MH=t.MH,N=MW*MH,K=WM.kind;
 const cnt=B=>{let n=0;for(let i=0;i<N;i++)for(let b=1;b<16;b<<=1)if(B[i]&b)n++;return n};
 {
  const land=t.ledgeBits(WM,t.TOWNS,'land'),nl=cnt(land);
  ok(t.ledgeSrc()==='atlas'&&!('atlasOn' in window)&&!t.PREFS.mapart,'the atlas the map\'s one painter, no other to choose: the ledges its faces');
  const atl=t.ledgeBits(),na=cnt(atl);
  ok(atl!==land&&atl.pk&&na<nl/4,'its ledges its own: '+na+' steps barred against the other painter\'s '+nl+' (its plains flat, its terraces a step each, climbed)');
  // ---- its heights its painting's: the land as painted round you
  {Kit.goTo(P.x,P.y);for(let i=0;i<5;i++)t.updateWorld(1/30);for(let i=0;i<120;i++){t.drawWorld();t.WorldArt.step(60)}t.drawWorld();
   const A=t.atlasHeight(WM);let n=0,same=0,worst=0;
   for(let y=P.y-200;y<P.y+200;y+=7)for(let x=P.x-300;x<P.x+300;x+=7){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH||K[ty*MW+tx]===t.T_WATER)continue;
    const c=t.WorldArt.chunks.get(Math.floor(y/t.CHUNK)*t.WorldArt.cols+Math.floor(x/t.CHUNK));if(!c||!c.lift)continue;n++;const d=Math.abs(t.liftAt(x,y)-A(x,y));if(d<1)same++;worst=Math.max(worst,d)}
   ok(n>500&&same/n>.97,'its heights are the land as it is painted: '+same+' of '+n+' points within a px (worst '+worst.toFixed(1)+')')}
  // ---- a step the other painter barred, the atlas open: walked straight
  {let i0=-1,j0=-1;for(let i=0;i<N&&i0<0;i++){const x=i%MW;if(x+1<MW&&land[i]&1&&!(atl[i]&1)&&!(atl[i+1]&4)&&t.walkTile(i)&&t.walkTile(i+1)&&!t.bridgeSide(i)&&!t.bridgeSide(i+1)){i0=i;j0=i+1}}
   const at=i=>[(i%MW+.5)*TILE,(Math.floor(i/MW)+.5)*TILE],[x0,y0]=at(i0),[x1,y1]=at(j0),p=i0>=0?t.findPath(x0,y0,x1,y1,8):null;
   ok(i0>=0&&p&&p.length===1&&p[0]===j0&&t.ledgeOk(i0,j0),'a step the other painter\'s face barred, none painted here: walked over in one ('+(p?p.length:'none')+')')}
  // ---- a bridge: its deck at its banks as painted, short
  {const BR=t.waysOf(t.WorldArt.ensure()).bridges.filter(b=>Math.hypot(b.mx-P.x,b.my-P.y)<400);let n=0,bad=[];
   for(const b of BR){const c=t.WorldArt.chunks.get(Math.floor(b.my/t.CHUNK)*t.WorldArt.cols+Math.floor(b.mx/t.CHUNK));if(!c||!c.lift)continue;t.bridgePic(b,2);const p=b.pr,len=(p.hi-p.lo)/2/TILE,wat=b.L/TILE;n++;
    if(p.DL>Math.max(p.lA,p.lB)+2||len>wat+1.25)bad.push(Math.round(b.mx/TILE)+','+Math.round(b.my/TILE)+' deck '+p.DL+' banks '+p.lA+'/'+p.lB+' '+len.toFixed(1)+' tiles over '+wat.toFixed(1))}
   ok(n>0&&!bad.length,'the bridges round you: each deck at its higher bank as painted, a tile at most longer than its water ('+n+(bad.length?'; '+bad.slice(0,3).join('; '):'')+')')}
  ok(t.ledgeBits(WM,t.TOWNS,'land')===land&&t.ledgeBits()===atl,'the land\'s ledges still there when asked for by name (the generator\'s camps), the map\'s the atlas\'s')
 }
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
