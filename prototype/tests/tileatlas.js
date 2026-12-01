'use strict';
// The map's ground from a tile atlas (the owner, 2026-12-01: "convert current tiles into tileset and cover 8 directional tiles, angle
// tile, blend tiles, hill, edge and etc. the tileset is 32x32 per tile. Each tile should also check for its neighbors"; gfx/tileatlas.js
// TileAtlas, atlasChunk, atlasSheet; data/world.js TILE_ATLAS): off unless asked, today's painter then; its pieces 32 x 32, 16 masks a
// ground in its variants, baked from the engine's own colours without Math.random, each piece's edge meeting its neighbour's; a chunk
// painted with it keeps every record the game reads (its picture's size, wet, shallows, lift, ground row, props), agrees with today's
// painter on where the water is, steps its land in terraces, and a man on it wades and is hidden behind a rise as on today's; what
// it costs, beside today's.
Kit.suite(({ok,info})=>{const t=T,G=t.G,TA=t.TILE_ATLAS,WA=t.WorldArt,A=t.ATLAS;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);G.paused=true;
 ok(TA.on===false&&!t.atlasOn(),'off unless asked (TILE_ATLAS.on false)');
 const was=TA.on;try{TA.on=true;ok(t.atlasOn(),'on when TILE_ATLAS.on')}finally{TA.on=was}
 // (the pieces: 16 masks a ground, each S x S, in its variants; baked without Math.random, the same twice)
 const S=A.S,V=A.V,rnd=Math.random;let calls=0;Math.random=function(){calls++;return rnd()};let g,s;
 try{g=A.ground(0,t.TERK.grass);s=A.steps();A.face(1,1);A.lips();t.atlasSheet('desert')}finally{Math.random=rnd}
 ok(S===32&&V>=2&&V<=3&&g.width===16*S&&g.height===V*S&&s.width===16*S,'a ground\'s pieces: 16 masks across, '+V+' variants down, '+S+' x '+S+' each');
 ok(calls===0,'baked without Math.random ('+calls+' calls)');
 {const B=new t.TileAtlas(),a=A.texOf(2,t.TERK.sand,1),b=B.texOf(2,t.TERK.sand,1);let same=a.length===b.length;for(let k=0;k<a.length&&same;k++)same=a[k]===b[k];ok(same,'a piece baked again is the same, px for px')}
 {let full=true,none=true;for(let v=0;v<V;v++){full=full&&A.shape(15,v,false).every(q=>q===1);none=none&&A.shape(0,v,false).every(q=>q===0)}ok(full&&none,'mask 15 the whole tile, mask 0 none of it')}
 // (a piece meets its neighbour: east-west, the right column of mask m against the left of any m2 whose west corners are m's east ones;
 //  north-south the same with rows; any variants)
 {let worst=0,pairs=0;const sh=(m,v)=>A.shape(m,v,false);
  for(let m=0;m<16;m++)for(let m2=0;m2<16;m2++)for(let v=0;v<V;v++)for(let v2=0;v2<V;v2++){
   if(((m>>1)&1)===(m2&1)&&((m>>3)&1)===((m2>>2)&1)){let d=0;for(let y=0;y<S;y++)if(sh(m,v)[y*S+S-1]!==sh(m2,v2)[y*S])d++;worst=Math.max(worst,d);pairs++}
   if(((m>>2)&1)===(m2&1)&&((m>>3)&1)===((m2>>1)&1)){let d=0;for(let x=0;x<S;x++)if(sh(m,v)[(S-1)*S+x]!==sh(m2,v2)[x])d++;worst=Math.max(worst,d);pairs++}}
  ok(worst<=3,'every piece meets each neighbour it can have ('+pairs+' pairs, any variants): at most '+worst+' px of '+S+' along the edge apart')}
 // (two chunks: a town's, by water, and the hilliest)
 const fine=t.paintRes(),town=t.TOWNS.find(h=>h.kind==='town'),MW=t.MW,K=t.WM.kind;
 let hill=null,hn=-1;for(let cy=0;cy<WA.rows;cy++)for(let cx=0;cx<WA.cols;cx++){let n=0;for(let ty=cy*32;ty<Math.min(t.MH,cy*32+32);ty++)for(let tx=cx*32;tx<Math.min(MW,cx*32+32);tx++){const k=K[ty*MW+tx];if(k===t.T_HILL||k===t.T_MOUNT)n++}if(n>hn){hn=n;hill=[cx,cy]}}
 const paint=(c,on)=>{TA.on=on;try{const j=WA.paintJob(c[0],c[1],fine),t0=performance.now();t.runGen(j.gen);return{j,ms:performance.now()-t0}}finally{TA.on=was}};
 const tc=[Math.floor(town.x/t.CHUNK),Math.floor(town.y/t.CHUNK)];paint(tc,true);
 const A0=paint(tc,false),B0=paint(tc,true),a=A0.j.rec,b=B0.j.rec,[,,w,h]=WA.rect(tc[0],tc[1]);
 ok(a.gms===undefined&&b.gms>0,'off: today\'s painter (terrainChunk); on: the atlas\'s (atlasChunk)');
 ok(b.fcv&&b.fcv.width===a.fcv.width&&b.fcv.height===a.fcv.height&&b.fr===a.fr,'its picture the same size as today\'s ('+b.fcv.width+' x '+b.fcv.height+' at '+fine+'x)');
 ok(['wet','shd','lift','dep'].every(k=>b[k]&&b[k].length===w*h)&&b.dep.some(v=>v>=0),'every record the game reads, one a game px (wet, shd, lift, dep)');
 ok(b.shore instanceof Int16Array&&b.flow instanceof Int16Array&&b.props.length>50&&b.grass&&b.grass.n>50,'its props ('+b.props.length+') and grass ('+(b.grass&&b.grass.n)+'); shore and flow empty');
 {let agree=0;for(let k=0;k<w*h;k++)if(!!a.wet[k]===!!b.wet[k])agree++;ok(agree/(w*h)>.93,'the water where today\'s painter has it ('+(agree/(w*h)*100).toFixed(1)+'% of game px)')}
 // (terraces: the hilly chunk's lift in whole steps of a face, many of them, a face's rows where it steps)
 const C=paint(hill,true),c=C.j.rec,Lh=paint(hill,false),Fr=Math.round(TA.terrace.face*fine/2),[HX,HY,hw,hh]=WA.rect(hill[0],hill[1]);
 {const L=new Set(c.lift);let whole=true;for(const v of L)whole=whole&&v%Fr===0;let faces=0;for(let k=0;k<hw*(hh-1);k++)if(c.dep[k]>=0&&c.dep[k]===c.dep[k+hw])faces++;
  ok(whole&&L.size>=4,'the hills in terraces: '+L.size+' steps in chunk '+hill+', each lift a whole number of faces ('+Fr+' fine px)');
  ok(faces>200,'their faces drawn: '+faces+' game px of faces (the ground row above them shown again: dep)')}
 info('chunk '+tc+' at '+fine+'x: today\'s painter '+Math.round(A0.ms)+' ms, the atlas '+Math.round(B0.ms)+' ms (its ground '+Math.round(b.gms)+' ms); hills '+hill+': '+Math.round(Lh.ms)+' vs '+Math.round(C.ms)+' ms; the pieces baked in '+Math.round(A.bakeMs)+' ms');
 ok(B0.ms<A0.ms&&C.ms<Lh.ms,'quicker than today\'s painter');
 // (a man on the atlas's chunks: he wades where they are wet, the ground's lift is theirs, a rise in front of him hides him)
 WA.done({k:tc[1]*WA.cols+tc[0],rec:b});WA.done({k:hill[1]*WA.cols+hill[0],rec:c});
 {let wx=-1,wy=-1,best=0;for(let k=0;k<w*h;k++)if(b.wet[k]&&b.shd[k]>best){best=b.shd[k];wx=tc[0]*t.CHUNK+k%w;wy=tc[1]*t.CHUNK+Math.floor(k/w)}
  ok(wx>=0&&t.drawnWet(wx+.5,wy+.5)&&t.drawnDepth(wx+.5,wy+.5)>0,'a man in its water wades (wet, depth '+(wx>=0?t.drawnDepth(wx+.5,wy+.5).toFixed(2):'-')+')')}
 {let at=null;for(let y=HY+40;y<HY+hh-40&&!at;y+=3)for(let x=HX+20;x<HX+hw-20&&!at;x+=3){const L=t.liftAt(x,y);if(c.wet[(y-HY)*hw+x-HX])continue;if(t.frontRise(x,y,L)>t.LIFT_FRONT.shallow){const p=t.liftPlan(x,y,L);if(p&&p.runs.length)at={x,y,L,n:p.runs.length/3}}}
  ok(at&&at.L===c.lift[(at.y-HY)*hw+at.x-HX]/c.fr,'the ground\'s lift read from its record (liftAt)');
  ok(!!at,'a man behind a terrace\'s rise is covered by the ground in front ('+(at?at.n+' runs at '+at.x+','+at.y:'none found')+')')}
 {const fr=[];for(const on of [false,true]){TA.on=on;WA.invalidate();t.fitScreen();t.P.x=HX+hw/2;t.P.y=HY+hh/2;G.cam.x=t.P.x-t.VW/2;G.cam.y=t.P.y-t.VH/2;for(let i=0;i<400;i++){t.drawWorld();WA.step(200);if(i>8&&!WA.jobs.size&&!WA.queue.length)break}
   const t0=performance.now();for(let i=0;i<30;i++)t.drawWorld();fr.push((performance.now()-t0)/30)}TA.on=was;WA.invalidate();
  info('a frame on the map over the hills: today\'s painter\'s chunks '+fr[0].toFixed(1)+' ms, the atlas\'s '+fr[1].toFixed(1)+' ms')}});
