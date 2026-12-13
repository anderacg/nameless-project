'use strict';
// The map's ground from a tile atlas (the owner, 2026-12-01: "convert current tiles into tileset and cover 8 directional tiles, angle
// tile, blend tiles, hill, edge and etc. the tileset is 32x32 per tile. Each tile should also check for its neighbors"; gfx/tileatlas.js
// TileAtlas, atlasChunk, atlasSheet; data/world.js TILE_ATLAS): the map's one painter (2026-12-03: "Use only atlas and no more option";
// its comparison with the painters it replaced: archive/painters/tests/tileatlas-vs-standard.js); its pieces 32 x 32, 16 masks a
// ground in its variants, baked from the engine's own colours without Math.random, each piece's edge meeting its neighbour's; a chunk
// keeps every record the game reads (its picture's size, wet, shallows, lift, ground row, props, the shore's foam and the rivers'
// current), its water where the map's is, coloured smoothly by its depth, its land stepped in terraces only on the hills, white water
// where a river runs off one, and a man on it wades and is hidden behind a rise; what it costs.
Kit.suite(({ok,info})=>{const t=T,G=t.G,TA=t.TILE_ATLAS,WA=t.WorldArt,A=t.ATLAS;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);G.paused=true;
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
 const paint=c=>{const j=WA.paintJob(c[0],c[1],fine),t0=performance.now();t.runGen(j.gen);return{j,ms:performance.now()-t0}};
 const tc=[Math.floor(town.x/t.CHUNK),Math.floor(town.y/t.CHUNK)];paint(tc);
 const B0=paint(tc),b=B0.j.rec,[,,w,h]=WA.rect(tc[0],tc[1]);
 ok(b.gms>0,'the atlas paints the chunk (atlasChunk: its ground '+Math.round(b.gms)+' ms)');
 ok(b.fcv&&b.fcv.width===w*fine&&b.fr===fine,'its picture the chunk\'s width at the scene\'s scale ('+b.fcv.width+' x '+b.fcv.height+' at '+fine+'x)');
 ok(['wet','shd','lift','dep'].every(k=>b[k]&&b[k].length===w*h)&&b.dep.some(v=>v>=0),'every record the game reads, one a game px (wet, shd, lift, dep)');
 ok(b.shore instanceof Int16Array&&b.flow instanceof Int16Array&&b.props.length>50&&b.grass&&b.grass.n>50,'its props ('+b.props.length+') and grass ('+(b.grass&&b.grass.n)+')');
 {let agree=0;const X0=tc[0]*t.CHUNK,Y0=tc[1]*t.CHUNK;for(let k=0;k<w*h;k++){const gx=X0+k%w,gy=Y0+Math.floor(k/w);if(!!b.wet[k]===(K[(gy>>4)*MW+(gx>>4)]===t.T_WATER))agree++}
  ok(agree/(w*h)>.9,'its water where the map\'s water tiles are ('+(agree/(w*h)*100).toFixed(1)+'% of game px; its shore curved across the tiles\' edges)')}
 /* (the water by its depth, smooth (the owner, 2026-12-01: "I like it please extend for waters and etc"; the prototype's three bands
    stepped along the coast): the picture's still water, its mean brightness by its distance to the land (shd, game px), darker out
    from the shore and never jumping from one distance to the next; the shore's foam by the water, the rivers' current on it) */
 {let co=null,cn=-1;for(let cy=0;cy<WA.rows;cy++)for(let cx=0;cx<WA.cols;cx++){let n=0,m=0;for(let ty=cy*32;ty<Math.min(t.MH,cy*32+32);ty++)for(let tx=cx*32;tx<Math.min(MW,cx*32+32);tx++){m++;const i=ty*MW+tx;if(K[i]===t.T_WATER&&!(t.WM.river[i]&3))n++}const q=Math.min(n,m-n)/m;if(q>cn){cn=q;co=[cx,cy]}}
  const cb=paint(co).j.rec,[,,cw,ch]=WA.rect(co[0],co[1]);
  const lumBy=rec=>{const D=rec.fcv.getContext('2d').getImageData(0,0,rec.fcv.width,rec.fcv.height).data,W2=rec.fcv.width,S=new Float64Array(24),N=new Float64Array(24);
    for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=y*cw+x,d=rec.shd[k];if(rec.wet[k]!==1||d<1||d>=24)continue;const sy=y*fine+1-rec.lift[k];if(sy<0)continue;const o=(sy*W2+x*fine+1)*4;S[d]+=D[o]*.3+D[o+1]*.59+D[o+2]*.11;N[d]++}
    const L=[];for(let d=1;d<24;d++)L.push(N[d]>30?S[d]/N[d]:null);return L};
  const Lb=lumBy(cb),pr=L=>L.map(v=>v==null?'-':Math.round(v)).join(' ');let jump=0,n=0;for(let d=1;d<Lb.length;d++)if(Lb[d]!=null&&Lb[d-1]!=null){jump=Math.max(jump,Math.abs(Lb[d]-Lb[d-1]));n++}
  info('the coast\'s chunk '+co+': its still water\'s brightness by its distance to the land (game px 1-23): '+pr(Lb));
  const f=Lb.find(v=>v!=null),l=[...Lb].reverse().find(v=>v!=null);
  ok(n>=8&&jump<=12&&f>l,'its depth smooth from the shore out: darker by '+Math.round(f-l)+', at most '+Math.round(jump)+' brighter or darker from one game px of distance to the next ('+n+' steps)');
  // (the shore's foam: its px on the ground (each screen px's ground row: dep), by the water: a wet game px within 5)
  const gr=(rec,A)=>{const o=[];for(let k=0;k<A.length;k+=3){const x=A[k]>>1,y=A[k+1]>>1,g=rec.dep[y*cw+x];if(g>=0)o.push(x,g-co[1]*t.CHUNK)}return o};
  const gb=gr(cb,cb.shore),wetNear=(x,y)=>{for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<cw&&Y<ch&&cb.wet[Y*cw+X])return true}return false};
  let near=0;for(let k=0;k<gb.length;k+=2)if(wetNear(gb[k],gb[k+1]))near++;const nb=gb.length/2;
  ok(nb>100&&near/nb>.9,'the shore\'s foam rides its px ('+nb+' px), '+(near/(nb||1)*100).toFixed(0)+'% of them within 5 game px of its water')}
 // (the rivers' current: the chunk with the most river px's, its moving lanes on the river's px)
 {let rv=null,rn=-1;for(let cy=0;cy<WA.rows;cy++)for(let cx=0;cx<WA.cols;cx++){let n=0;for(let ty=cy*32;ty<Math.min(t.MH,cy*32+32);ty++)for(let tx=cx*32;tx<Math.min(MW,cx*32+32);tx++)if((t.WM.river[ty*MW+tx]&3)===1)n++;if(n>rn){rn=n;rv=[cx,cy]}}
  const rb=paint(rv).j.rec,cur=F=>{let n=0;for(let k=0;k<F.length;k+=5)if(F[k+2]>=0)n++;return n},[,,rw]=WA.rect(rv[0],rv[1]);let on=0;
  for(let k=0;k<rb.flow.length;k+=5){if(rb.flow[k+2]<0)continue;const gx=rb.flow[k]>>1,gy=rb.flow[k+1]>>1;let any=false;for(let v=-2;v<=2&&!any;v++)for(let u=-2;u<=2;u++){const q=(gy+v)*rw+gx+u;if(q>=0&&q<rb.wet.length&&rb.wet[q]){any=true;break}}if(any)on++}
  const nb=cur(rb.flow);ok(nb>100&&on>=nb*.9,'the rivers\' current in chunk '+rv+': '+nb+' px of it, '+on+' on the river\'s water')}
 // (terraces: the hilly chunk's lift in whole steps of a face, a face's rows where it steps; only on the hills and mountains (the
 //  owner's comparison, 2026-12-01: a cliff on every gentle slope): a game px with no hill nor mountain tile near it never lifted)
 const C=paint(hill),c=C.j.rec,Fr=Math.round(TA.terrace.face*fine/2),[HX,HY,hw,hh]=WA.rect(hill[0],hill[1]);
 {const MW=T.MW,nm=k=>{const tx=(HX+k%hw)>>4,ty=(HY+(k/hw|0))>>4;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(T.massifAt((ty+b)*MW+tx+a))return false;return true},L=new Set(c.lift.filter((v,k)=>nm(k)));let whole=true;for(const v of L)whole=whole&&v%Fr===0;let faces=0;for(let k=0;k<hw*(hh-1);k++)if(c.dep[k]>=0&&c.dep[k]===c.dep[k+hw])faces++;
  ok(whole&&L.size>=3,'the hills in terraces: '+L.size+' steps in chunk '+hill+', each lift a whole number of faces ('+Fr+' fine px)');
  ok(faces>200,'their faces drawn: '+faces+' game px of faces (the ground row above them shown again: dep)')}
 {const R=TA.terrace.hill[0]+1,MH=t.MH,hilly=(gx,gy)=>{const tx=gx>>4,ty=gy>>4;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const x=tx+u,y=ty+v;if(x<0||y<0||x>=MW||y>=MH)continue;const k=K[y*MW+x];if(k===t.T_HILL||k===t.T_MOUNT)return true}return false};
  let flat=0,bad=0,lifted=0;for(const [rec,cc] of [[b,tc],[c,hill]]){const [X0,Y0,ww,hh2]=WA.rect(cc[0],cc[1]);for(let y=0;y<hh2;y+=2)for(let x=0;x<ww;x+=2){const L=rec.lift[y*ww+x];if(L)lifted++;if(hilly(X0+x,Y0+y))continue;flat++;if(L)bad++}}
  ok(flat>1000&&bad===0,'no step off the hills: '+flat+' game px far from any hill or mountain, '+bad+' of them lifted ('+lifted+' lifted in all)')}
 // (falls: where a river runs off a step, white water down its face and foam at its foot (rec.flow: -1 a fall's px, -2 its foam), in
 //  the first chunk by the hills with a river through it that has one)
 {const cand=[];for(let cy=0;cy<WA.rows;cy++)for(let cx=0;cx<WA.cols;cx++){let nr=0,nh=0;for(let ty=cy*32;ty<Math.min(t.MH,cy*32+32);ty++)for(let tx=cx*32;tx<Math.min(MW,cx*32+32);tx++){const i=ty*MW+tx;if(t.WM.river[i]&3)nr++;if(K[i]===t.T_HILL||K[i]===t.T_MOUNT)nh++}if(nr>20&&nh>40)cand.push([Math.min(nr,200)*nh,cx,cy])}
  cand.sort((x,y)=>y[0]-x[0]);let fall=null;for(const [,cx,cy] of cand.slice(0,6)){const F=paint([cx,cy]).j.rec.flow;let f=0,p=0;for(let k=0;k<F.length;k+=5){if(F[k+2]===-1)f++;else if(F[k+2]===-2)p++}if(f){fall={cx,cy,f,p};break}}
  ok(fall&&fall.p>0,'falls where a river runs off a terrace: '+(fall?fall.f+' px of white water and '+fall.p+' of foam at the foot in chunk '+fall.cx+','+fall.cy:'none in '+cand.length+' chunks by the hills'))}
 info('chunk '+tc+' at '+fine+'x: '+Math.round(B0.ms)+' ms (its ground '+Math.round(b.gms)+' ms); hills '+hill+': '+Math.round(C.ms)+' ms; the pieces baked in '+Math.round(A.bakeMs)+' ms');
 // (a man on the atlas's chunks: he wades where they are wet, the ground's lift is theirs, a rise in front of him hides him)
 WA.done({k:tc[1]*WA.cols+tc[0],rec:b});WA.done({k:hill[1]*WA.cols+hill[0],rec:c});
 {let wx=-1,wy=-1,best=0;for(let k=0;k<w*h;k++)if(b.wet[k]&&b.shd[k]>best){best=b.shd[k];wx=tc[0]*t.CHUNK+k%w;wy=tc[1]*t.CHUNK+Math.floor(k/w)}
  ok(wx>=0&&t.drawnWet(wx+.5,wy+.5)&&t.drawnDepth(wx+.5,wy+.5)>0,'a man in its water wades (wet, depth '+(wx>=0?t.drawnDepth(wx+.5,wy+.5).toFixed(2):'-')+')')}
 {let at=null;for(let y=HY+40;y<HY+hh-40&&!at;y+=3)for(let x=HX+20;x<HX+hw-20&&!at;x+=3){const L=t.liftAt(x,y);if(c.wet[(y-HY)*hw+x-HX])continue;if(t.frontRise(x,y,L)>t.LIFT_FRONT.shallow){const p=t.liftPlan(x,y,L);if(p&&p.runs.length)at={x,y,L,n:p.runs.length/3}}}
  ok(at&&at.L===c.lift[(at.y-HY)*hw+at.x-HX]/c.fr,'the ground\'s lift read from its record (liftAt)');
  ok(!!at,'a man behind a terrace\'s rise is covered by the ground in front ('+(at?at.n+' runs at '+at.x+','+at.y:'none found')+')')}
 // (a brook a road crosses with no bridge: the road over it, not its water over the road (the owner, 2026-12-13: "Can you fix a small
 //  streams above the road as well?"): dry at the crossing, the brook's water beside the road)
 {const Y=t.waysOf(WA.plan),SA=Y.SA,RA=Y.RA,BB=t.WORLD_WAYS.bridge.brook,bmax=t.WORLD_WAYS.river.brook[1]*t.WAY_LP+.01,C=t.CHUNK,got=[];
  for(let k=0;k<RA.length/6&&got.length<3;k++){const a=k*6,ax=RA[a],ay=RA[a+1],dx=RA[a+2]-ax,dy=RA[a+3]-ay;
   for(let q=0;q<SA.length/6;q++){const p=q*6;if(Math.max(SA[p+4],SA[p+5])>bmax)continue;const cx=SA[p],cy=SA[p+1],ex=SA[p+2]-cx,ey=SA[p+3]-cy,den=dx*ey-dy*ex;if(Math.abs(den)<1e-6)continue;
    const u=((cx-ax)*ey-(cy-ay)*ex)/den,v=((cx-ax)*dy-(cy-ay)*dx)/den;if(u<0||u>1||v<0||v>1)continue;const x=Math.round(ax+dx*u),y=Math.round(ay+dy*u),tx=x>>4,ty=y>>4,i=ty*MW+tx;
    if(K[i]===t.T_WATER||K[i]===t.T_FORD||(t.WM.river[i]&3)||Y.bridges.some(b=>Math.hypot(b.mx-x,b.my-y)<b.L)||x%C<24||y%C<24||x%C>C-24||y%C>C-24)continue;
    const L=Math.hypot(ex,ey)||1,o=RA[a+4]+4,bx=Math.round(x+ex/L*o/Math.abs((ex*dy-ey*dx)/(L*Math.hypot(dx,dy)||1))),by=Math.round(y+ey/L*o/Math.abs((ex*dy-ey*dx)/(L*Math.hypot(dx,dy)||1)));
    if(Math.floor(bx/C)!==Math.floor(x/C)||Math.floor(by/C)!==Math.floor(y/C))continue;got.push({x,y,bx,by,m:Y.RM[k]});break}}
  const res=got.map(g=>{const c=[Math.floor(g.x/C),Math.floor(g.y/C)],R=paint(c).j.rec,[X0,Y0,w0]=WA.rect(c[0],c[1]),wet=(x,y)=>R.wet[(y-Y0)*w0+x-X0];return {...g,on:wet(g.x,g.y),by:wet(g.bx,g.by)}});
  ok(res.length>0&&res.every(g=>!g.on),'a road over every brook it crosses with no bridge (none of its water at the crossing: '+res.map(g=>g.x+','+g.y+' '+t.ROAD_MATS.names[g.m]+(g.on?' wet':' dry')).join('; ')+')');
  info('the brook beside the road at those crossings: '+res.map(g=>g.by?'water':'land').join(', '))}
 {WA.invalidate();t.fitScreen();t.P.x=HX+hw/2;t.P.y=HY+hh/2;G.cam.x=t.P.x-t.VW/2;G.cam.y=t.P.y-t.VH/2;for(let i=0;i<400;i++){t.drawWorld();WA.step(200);if(i>8&&!WA.jobs.size&&!WA.queue.length)break}
  const t0=performance.now();for(let i=0;i<30;i++)t.drawWorld();WA.invalidate();
  info('a frame on the map over the hills: '+((performance.now()-t0)/30).toFixed(1)+' ms')}});
